import { test, expect } from '@playwright/test';
import { SERVERS, TEST_IDS, installGoogleMocks } from './helpers';

const LGPD_URL =
	'https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm';
const ADS_SETTINGS_URL = 'https://www.google.com/settings/ads';
const ABOUT_ADS_URL = 'https://www.aboutads.info/choices/';
const GOOGLE_PARTNER_URL = 'https://policies.google.com/technologies/partner-sites';

async function expectExternalLink(page: import('@playwright/test').Page, selector: string) {
	const link = page.locator(selector).first();
	await expect(link).toBeVisible();
	await expect(link).toHaveAttribute('target', '_blank');
	const rel = (await link.getAttribute('rel')) ?? '';
	expect(rel).toContain('noopener');
	expect(rel).toContain('noreferrer');
}

test.describe('Páginas institucionais', () => {
	test('seja-membro com URL configurada: título, texto, botão externo e sem formulário/anúncio', async ({
		page,
	}) => {
		await installGoogleMocks(page);
		await page.goto('/seja-membro/');

		await expect(page.locator('h1')).toHaveText('Seja membro e me pague um café');
		const main = page.locator('main');
		const text = (await main.innerText()).toLowerCase();
		expect(text).toContain('voluntário');
		expect(text).toContain('não há benefícios');
		expect(text).toContain('plataforma externa');
		expect(text).toContain('fora do blog');

		const button = page.locator('a[data-support-button]');
		await expect(button).toBeVisible();
		await expect(button).toHaveAttribute('href', TEST_IDS.supportUrl);
		await expect(button).toHaveAttribute('target', '_blank');
		const rel = (await button.getAttribute('rel')) ?? '';
		expect(rel).toContain('noopener');
		expect(rel).toContain('noreferrer');

		await expect(page.locator('main form, main input, main textarea')).toHaveCount(0);
		await expect(page.locator('[data-ad-slot], ins.adsbygoogle')).toHaveCount(0);
		expect(text).not.toContain('clique no anúncio');
	});

	test('seja-membro sem URL configurada (servidor plain): aviso e nenhum botão quebrado', async ({
		page,
	}) => {
		await installGoogleMocks(page);
		await page.goto(SERVERS.plain + '/seja-membro/');

		await expect(page.locator('h1')).toHaveText('Seja membro e me pague um café');
		await expect(page.locator('main')).toContainText('O apoio estará disponível em breve.');
		await expect(page.locator('a[data-support-button]')).toHaveCount(0);
		await expect(page.locator('main a[href^="http"]')).toHaveCount(0);
	});

	test('política de privacidade: seções LGPD, data de atualização, dados configurados e avisos do AdSense', async ({
		page,
	}) => {
		await installGoogleMocks(page);
		const response = await page.goto('/politica-de-privacidade/');
		expect(response?.status()).toBe(200);
		await expect(page.locator('h1').first()).toContainText(/Política de Privacidade/i);

		const main = page.locator('main');
		const text = (await main.innerText()).toLowerCase();
		for (const term of [
			'controlador',
			'encarregado',
			'e-mail',
			'cookies',
			'finalidade',
			'bases legais',
			'consentimento',
			'compartilhamento',
			'transferência internacional',
			'retenção',
			'direitos do titular',
			'revogação',
			'preferências de cookies',
		]) {
			expect(text, `termo LGPD ausente: ${term}`).toContain(term);
		}

		expect(text).toContain('controlador de teste');
		expect(text).toContain('contato@example.com');
		expect(text).toContain('encarregado de teste');
		expect(text).toContain('dpo@example.com');
		expect(text).toContain('18 de dezembro de 2026');
		expect(text).toContain('disponível em planalto.gov.br');
		expect(text).toContain('clica em aceitar');
		expect(text).toContain('em aboutads.info');
		expect(text).toContain('saiba mais em como o google usa informações');

		expect(text).toContain(
			'terceiros, incluindo o google, usam cookies para veicular anúncios com base em visitas anteriores',
		);
		expect(text).toContain('o google e parceiros podem veicular anúncios com base nessas visitas');
		expect(text).toContain('como o google usa informações de sites ou apps que usam nossos serviços');

		await expectExternalLink(page, `a[href="${ADS_SETTINGS_URL}"]`);
		await expectExternalLink(page, `a[href="${ABOUT_ADS_URL}"]`);
		await expectExternalLink(page, `a[href="${GOOGLE_PARTNER_URL}"]`);
		await expectExternalLink(page, `a[href="${LGPD_URL}"]`);

		const allExternal = page.locator('main a[href^="http"]');
		const total = await allExternal.count();
		expect(total).toBeGreaterThanOrEqual(4);
		for (let index = 0; index < total; index++) {
			const link = allExternal.nth(index);
			expect(await link.getAttribute('href')).toMatch(/^https:\/\//);
			await expect(link).toHaveAttribute('target', '_blank');
			const rel = (await link.getAttribute('rel')) ?? '';
			expect(rel).toContain('noopener');
			expect(rel).toContain('noreferrer');
		}
	});

	test('política no servidor sem dados jurídicos configurados não inventa controlador', async ({
		page,
	}) => {
		await installGoogleMocks(page);
		await page.goto(SERVERS.plain + '/politica-de-privacidade/');
		const text = (await page.locator('main').innerText()).toLowerCase();
		expect(text).toContain('a definir');
		expect(text).not.toContain('controlador de teste');
		expect(text).not.toContain('contato@example.com');
	});

	test('link para a Política de Privacidade acessível na home, no artigo, no banner e no rodapé', async ({
		page,
	}) => {
		await installGoogleMocks(page);
		await page.goto('/');

		await expect(page.locator('footer a[href="/politica-de-privacidade/"]')).toBeVisible();
		await expect(page.locator('[data-cookie-banner] a[href="/politica-de-privacidade/"]')).toBeVisible();
		await expect(page.locator('[data-cookie-banner]')).toContainText(
			'Saiba mais na Política de Privacidade',
		);

		await page.goto('/blog/imposto-10/');
		await expect(page.locator('footer a[href="/politica-de-privacidade/"]')).toBeVisible();
		await expect(
			page.locator('[data-newsletter] a[href="/politica-de-privacidade/"]').first(),
		).toBeVisible();
	});
});
