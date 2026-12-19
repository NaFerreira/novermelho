import { test, expect } from '@playwright/test';
import {
	SERVERS,
	expectNoHorizontalOverflow,
	installGoogleMocks,
	storeConsent,
} from './helpers';

test.describe('Google AdSense', () => {
	test('sem consentimento: nenhum anúncio visível e nenhuma requisição', async ({ page }) => {
		const mocks = await installGoogleMocks(page);
		await page.goto('/');

		await expect(page.locator('[data-ad-slot]:visible')).toHaveCount(0);
		await expect(page.locator('ins.adsbygoogle:visible')).toHaveCount(0);
		await expect(page.locator('script[src*="adsbygoogle"]')).toHaveCount(0);
		expect(mocks.requests).toEqual([]);
	});

	test('home com aceite: script, rótulo Publicidade, abaixo da paginação, slot e altura reservada', async ({
		page,
	}, testInfo) => {
		const mocks = await installGoogleMocks(page);
		await storeConsent(page, 'accepted');
		await page.goto('/');

		const slot = page.locator('[data-ad-slot][data-ad-position="home"]');
		await expect(slot).toBeVisible();
		await expect(slot.locator('.ad-label')).toHaveText('Publicidade');

		await expect(
			page.locator(
				'script[src*="pagead2.googlesyndication.com/pagead/js/adsbygoogle.js"][src*="ca-pub-1234567890123456"]',
			),
		).toHaveCount(1);
		expect(mocks.requests.some((url) => url.includes('adsbygoogle.js'))).toBe(true);

		const ins = slot.locator('ins.adsbygoogle');
		await expect(ins).toHaveAttribute('data-ad-client', 'ca-pub-1234567890123456');
		await expect(ins).toHaveAttribute('data-ad-slot', '1111111111');
		await expect(ins).toHaveAttribute('data-ad-status', 'filled');

		const pagination = page.locator('[data-pagination]');
		const paginationBox = await pagination.boundingBox();
		const slotBox = await slot.boundingBox();
		expect(paginationBox).not.toBeNull();
		expect(slotBox).not.toBeNull();
		expect(slotBox!.y).toBeGreaterThanOrEqual(paginationBox!.y + paginationBox!.height - 1);

		const expectedMinHeight = testInfo.project.name === 'mobile-375' ? '100px' : '250px';
		const minHeight = await slot
			.locator('[data-ad-container]')
			.evaluate((element) => getComputedStyle(element).minHeight);
		expect(minHeight).toBe(expectedMinHeight);

		await expectNoHorizontalOverflow(page);
	});

	test('artigo com aceite: anúncio abaixo do conteúdo com o slot do artigo', async ({ page }) => {
		await installGoogleMocks(page);
		await storeConsent(page, 'accepted');
		await page.goto('/blog/imposto-10/');

		const slot = page.locator('[data-ad-slot][data-ad-position="article"]');
		await expect(slot).toBeVisible();
		await expect(slot.locator('.ad-label')).toHaveText('Publicidade');
		const ins = slot.locator('ins.adsbygoogle');
		await expect(ins).toHaveAttribute('data-ad-slot', '2222222222');
		await expect(ins).toHaveAttribute('data-ad-status', 'filled');

		const contentBottom = await page
			.locator('[data-article-body]')
			.evaluate((element) => element.getBoundingClientRect().bottom + window.scrollY);
		const slotTop = await slot.evaluate(
			(element) => element.getBoundingClientRect().top + window.scrollY,
		);
		expect(slotTop).toBeGreaterThanOrEqual(contentBottom - 1);

		await expectNoHorizontalOverflow(page);
	});

	test('anúncio não preenchido (unfilled): bloco e rótulo recolhidos', async ({ page }) => {
		await installGoogleMocks(page, { adStatus: 'unfilled' });
		await storeConsent(page, 'accepted');
		await page.goto('/');

		const slot = page.locator('[data-ad-slot][data-ad-position="home"]');
		await expect(slot).toHaveAttribute('data-ad-collapsed', 'true');
		await expect(slot).toBeHidden();
	});

	test('páginas vedadas: 404, apoio, política, categoria vazia e home vazia sem anúncio', async ({
		page,
	}) => {
		await installGoogleMocks(page);
		await storeConsent(page, 'accepted');

		await page.goto('/blog/imposto-rascunho/');
		await expect(page.locator('[data-ad-slot]:visible')).toHaveCount(0);

		await page.goto('/seja-membro/');
		await expect(page.locator('[data-ad-slot], ins.adsbygoogle')).toHaveCount(0);

		await page.goto('/politica-de-privacidade/');
		await expect(page.locator('[data-ad-slot]:visible')).toHaveCount(0);

		await page.goto('/');
		await page.locator('select[data-category-filter]').selectOption('como-funciona');
		await expect(page.locator('[data-empty-state]')).toBeVisible();
		await expect(page.locator('[data-ad-slot]:visible')).toHaveCount(0);

		await page.goto(SERVERS.empty + '/');
		await expect(page.locator('[data-empty-state]')).toBeVisible();
		await expect(page.locator('[data-ad-slot]')).toHaveCount(0);
	});

	test('script bloqueado: blocos recolhidos e leitura intacta', async ({ page }) => {
		await page.route(/googletagmanager\.com|google-analytics\.com|googlesyndication\.com/, (route) =>
			route.abort('failed'),
		);
		await storeConsent(page, 'accepted');
		await page.goto('/blog/imposto-10/');

		const slot = page.locator('[data-ad-slot][data-ad-position="article"]');
		await expect(slot).toHaveAttribute('data-ad-collapsed', 'true');
		await expect(slot).toBeHidden();
		await expect(page.locator('article h1')).toHaveText('Imposto 10: teste de listagem');
		await expect(page.locator('article')).toContainText('Conteudo de teste do artigo');
	});
});
