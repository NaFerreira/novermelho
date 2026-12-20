/**
 * Servidores de teste do Playwright.
 *
 * O Astro 7 permite apenas um `astro dev` por projeto (lock) e os servidores de
 * desenvolvimento compartilham o cache `.astro/`; por isso os três cenários de
 * teste sobem a partir de builds de produção separados, cada um com seu próprio
 * acervo de fixtures e variáveis de ambiente:
 *
 *   4421 — "full"  (19 publicados + 1 rascunho; integrações ligadas com IDs de teste de GA4)
 *   4422 — "empty" (0 artigos; integrações ligadas com IDs de teste de GA4)
 *   4423 — "plain" (acervo full; nenhuma variável PUBLIC_*; integrações desligadas)
 *   4424 — "gtm"   (acervo full; só Google Tag Manager configurado, sem GA4)
 * Portas alternativas para não conflitar com o `npm run dev` (4321) aberto na máquina.
 *
 * Os três servidores rodam no MESMO processo Node (via import dinâmico dos
 * entrypoints gerados pelo adapter): quando o Playwright encerra este processo,
 * as três portas são liberadas juntas, sem servidores órfãos.
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const astroBin = path.join(root, 'node_modules', 'astro', 'bin', 'astro.mjs');

const fixtureEnv = {
	PUBLIC_GA_ID: 'G-TEST123456',
	// AdSense usa o cliente padrão do projeto; os slots abaixo exercitam os blocos manuais.
	PUBLIC_ADSENSE_SLOT_HOME: '1111111111',
	PUBLIC_ADSENSE_SLOT_ARTICLE: '2222222222',
	PUBLIC_SUPPORT_URL: 'https://apoio.example/novermelho',
	PUBLIC_NEWSLETTER_ENABLED: 'true',
	PUBLIC_CONTROLLER_NAME: 'Controlador de Teste',
	PUBLIC_CONTROLLER_CONTACT: 'contato@example.com',
	PUBLIC_DPO_NAME: 'Encarregado de Teste',
	PUBLIC_DPO_CONTACT: 'dpo@example.com',
	PUBLIC_POLICY_UPDATED_AT: '2026-12-18',
	PUBLIC_POLICY_RETENTION:
		'Dados da newsletter ficam na plataforma externa enquanto a inscricao estiver ativa.',
};

const variants = [
	{
		name: 'empty',
		port: 4422,
		env: { ...fixtureEnv, BLOG_CONTENT_DIR: './tests/fixtures/content/empty' },
	},
	{
		name: 'plain',
		port: 4423,
		env: { BLOG_CONTENT_DIR: './tests/fixtures/content/full' },
	},
	{
		name: 'gtm',
		port: 4424,
		env: {
			...fixtureEnv,
			PUBLIC_GA_ID: '',
			PUBLIC_GTM_ID: 'GTM-TEST1234',
			BLOG_CONTENT_DIR: './tests/fixtures/content/full',
		},
	},
	{
		name: 'full',
		port: 4421,
		env: { ...fixtureEnv, BLOG_CONTENT_DIR: './tests/fixtures/content/full' },
	},
];

const cleanEnv = { ...process.env };
for (const key of Object.keys(cleanEnv)) {
	if (key.startsWith('PUBLIC_') || key === 'BLOG_CONTENT_DIR' || key === 'ASTRO_OUT_DIR') {
		delete cleanEnv[key];
	}
}
for (const key of Object.keys(process.env)) {
	if (!(key in cleanEnv)) delete process.env[key];
}
Object.assign(process.env, cleanEnv);

for (const variant of variants) {
	const outDir = `./.test-dist/${variant.name}`;
	fs.rmSync(path.join(root, outDir), { recursive: true, force: true });
	console.log(`[test-server] build ${variant.name} -> ${outDir}`);
	const result = spawnSync(process.execPath, [astroBin, 'build'], {
		cwd: root,
		stdio: 'inherit',
		env: { ...cleanEnv, ...variant.env, ASTRO_OUT_DIR: outDir, ASTRO_TELEMETRY_DISABLED: '1' },
	});
	if (result.status !== 0) {
		console.error(`[test-server] build ${variant.name} falhou`);
		process.exit(result.status ?? 1);
	}
}

for (const variant of variants) {
	const entry = path.join(root, '.test-dist', variant.name, 'server', 'entry.mjs');
	process.env.HOST = '127.0.0.1';
	process.env.PORT = String(variant.port);
	process.env.ASTRO_NODE_LOGGING = 'disabled';
	await import(pathToFileURL(entry).href);
	console.log(`[test-server] ${variant.name} pronto em http://127.0.0.1:${variant.port}`);
}

// Mantém o processo vivo enquanto o Playwright precisar dos servidores.
setInterval(() => {}, 1 << 30);
