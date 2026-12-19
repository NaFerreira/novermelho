import { defineConfig, devices } from '@playwright/test';

/**
 * Configuração dos testes de navegador (Playwright, gratuito).
 *
 * `tests/servers/start.mjs` gera três builds de produção isolados do acervo real
 * e sobe os servidores de teste:
 *   4421 — acervo "full"  (19 publicados + 1 rascunho; integrações ligadas com IDs de teste de GA4)
 *   4422 — acervo "empty" (0 artigos; integrações ligadas com IDs de teste de GA4)
 *   4423 — acervo "full"  (sem nenhuma variável PUBLIC_*; integrações desligadas)
 *   4424 — acervo "full"  (somente Google Tag Manager configurado, sem GA4)
 * Portas alternativas (não 4321) para conviver com o `npm run dev` aberto na máquina.
 *
 * Nenhuma chamada real a Google Analytics, Google AdSense ou newsletter acontece:
 * os testes interceptam essas rotas (ver `tests/helpers.ts`).
 */
export default defineConfig({
	testDir: './tests',
	fullyParallel: false,
	workers: 1,
	timeout: 45_000,
	expect: { timeout: 8_000 },
	outputDir: 'test-results',
	reporter: [['list']],
	use: {
		baseURL: 'http://localhost:4421',
		trace: 'retain-on-failure',
	},
	projects: [
		{
			name: 'mobile-375',
			use: { ...devices['Desktop Chrome'], viewport: { width: 375, height: 812 } },
		},
		{
			name: 'tablet-768',
			use: { ...devices['Desktop Chrome'], viewport: { width: 768, height: 1024 } },
		},
		{
			name: 'desktop-1280',
			use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 800 } },
		},
	],
	webServer: {
		command: 'node tests/servers/start.mjs',
		url: 'http://localhost:4421',
		reuseExistingServer: false,
		timeout: 240_000,
	},
});
