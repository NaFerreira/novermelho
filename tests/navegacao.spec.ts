import { test, expect } from '@playwright/test';
import {
	expectNoHorizontalOverflow,
	expectNoPageIssues,
	installGoogleMocks,
	watchPageIssues,
} from './helpers';

test.describe('Navegação, links e acessibilidade', () => {
	test('links internos da home respondem 200 e não há href vazio ou "#"', async ({ page, request }) => {
		await installGoogleMocks(page);
		await page.goto('/');

		const hrefs = await page.$$eval('a[href]', (anchors) =>
			anchors.map((anchor) => anchor.getAttribute('href') ?? ''),
		);
		expect(hrefs.some((href) => href === '' || href === '#')).toBe(false);

		for (const href of hrefs.filter((value) => value.startsWith('#'))) {
			const targetId = href.slice(1);
			expect(targetId.length, `âncora ${href} precisa apontar para um id`).toBeGreaterThan(0);
			await expect(page.locator(`#${targetId}`)).toHaveCount(1);
		}

		const internal = [
			...new Set(
				hrefs
					.filter((href) => href.startsWith('/'))
					.map((href) => href.split('#')[0])
					.filter(Boolean),
			),
		];
		expect(internal.length).toBeGreaterThan(3);

		for (const href of internal) {
			const response = await request.get(href);
			expect(response.status(), `link interno ${href}`).toBe(200);
		}
	});

	test('thumb abre o artigo na mesma aba', async ({ page, context }) => {
		await installGoogleMocks(page);
		await page.goto('/');

		const firstCardLink = page.locator('[data-posts-grid] article.post-card a').first();
		await expect(firstCardLink).toBeVisible();
		await expect(firstCardLink).toHaveAttribute('href', '/blog/imposto-10/');

		const pagesBefore = context.pages().length;
		await firstCardLink.click();
		await expect(page).toHaveURL(/\/blog\/imposto-10\/$/);
		expect(context.pages().length).toBe(pagesBefore);
		await expect(page.locator('article h1')).toHaveText('Imposto 10: teste de listagem');
	});

	test('links externos abrem em nova aba com HTTPS e rel seguro', async ({ page }) => {
		await installGoogleMocks(page);

		for (const path of ['/seja-membro/', '/politica-de-privacidade/']) {
			await page.goto(path);
			const externals = page.locator('a[href^="http"]');
			const count = await externals.count();
			expect(count, `links externos em ${path}`).toBeGreaterThan(0);

			for (let index = 0; index < count; index++) {
				const link = externals.nth(index);
				const href = await link.getAttribute('href');
				expect(href, `href externo em ${path}`).toMatch(/^https:\/\//);
				await expect(link).toHaveAttribute('target', '_blank');
				const rel = (await link.getAttribute('rel')) ?? '';
				expect(rel, `rel de ${href}`).toContain('noopener');
				expect(rel, `rel de ${href}`).toContain('noreferrer');
			}
		}
	});

	test('menu mobile abre, fecha e navega; no tablet/desktop o menu fica visível', async ({ page }, testInfo) => {
		await installGoogleMocks(page);
		await page.goto('/');

		const toggle = page.locator('[data-menu-toggle]');
		const menu = page.locator('#site-menu');

		if (testInfo.project.name === 'mobile-375') {
			await expect(toggle).toBeVisible();
			await expect(toggle).toHaveAttribute('aria-expanded', 'false');
			await expect(toggle).toHaveAttribute('aria-controls', 'site-menu');
			await expect(menu).toBeHidden();

			await toggle.click();
			await expect(toggle).toHaveAttribute('aria-expanded', 'true');
			await expect(menu).toBeVisible();

			await page.keyboard.press('Escape');
			await expect(toggle).toHaveAttribute('aria-expanded', 'false');
			await expect(menu).toBeHidden();

			await toggle.click();
			await expect(menu).toBeVisible();
			await menu.getByRole('link', { name: 'Seja membro e me pague um café' }).click();
			await expect(page).toHaveURL(/\/seja-membro\/$/);
			await expect(page.locator('main h1')).toHaveText('Seja membro e me pague um café');
		} else {
			await expect(toggle).toBeHidden();
			await expect(menu).toBeVisible();
			await expect(menu.getByRole('link', { name: 'Home' })).toBeVisible();
			await expect(menu.getByRole('link', { name: 'Seja membro e me pague um café' })).toBeVisible();
		}
	});

	test('teclado: skip link primeiro, foco visível e ativação com Enter', async ({ page }, testInfo) => {
		await installGoogleMocks(page);
		await page.goto('/');

		await page.keyboard.press('Tab');
		const firstFocus = page.locator(':focus');
		await expect(firstFocus).toHaveText('Pular para o conteúdo');

		const seen = new Set<string>();
		let focusAlwaysVisible = true;

		async function collectTabs() {
			for (let step = 0; step < 80; step++) {
				await page.keyboard.press('Tab');
				const info = await page.evaluate(() => {
					const element = document.activeElement as HTMLElement | null;
					if (!element || element === document.body) return null;
					const style = getComputedStyle(element);
					const outlineVisible =
						style.outlineStyle !== 'none' && Number.parseFloat(style.outlineWidth) >= 1;
					const focusVisible = outlineVisible || style.boxShadow !== 'none';
					const label =
						element.getAttribute('href') ||
						element.getAttribute('data-consent-choice') ||
						element.getAttribute('data-cookie-preferences') ||
						element.getAttribute('data-menu-toggle') ||
						element.getAttribute('id') ||
						(element.textContent ?? '').trim().slice(0, 40) ||
						element.tagName;
					return { label, focusVisible };
				});
				if (!info) break;
				if (step > 0 && info.label === '#top') break; // voltou ao skip link: percorreu tudo
				seen.add(info.label);
				if (!info.focusVisible) focusAlwaysVisible = false;
			}
		}

		if (testInfo.project.name === 'mobile-375') {
			// No celular o menu começa fechado; aberto, o foco fica contido no cabeçalho (folha cheia).
			await page.locator('[data-menu-toggle]').click();
			await expect(page.locator('#site-menu')).toBeVisible();
			await collectTabs();
			await page.keyboard.press('Escape');
			await expect(page.locator('#site-menu')).toBeHidden();
		}
		await collectTabs();

		const labels = [...seen].join(' | ');
		expect(focusAlwaysVisible, `controle sem foco visível em: ${labels}`).toBe(true);
		expect(labels).toContain('/blog/imposto-10/');
		expect(labels).toContain('/seja-membro/');
		expect(labels).toContain('/politica-de-privacidade/');
		expect(labels).toContain('accepted');
		expect(labels).toContain('rejected');

		// Enter ativa um link: foco no link de apoio e tecla Enter (no celular o menu precisa estar aberto)
		if (testInfo.project.name === 'mobile-375') {
			await page.locator('[data-menu-toggle]').click();
			await expect(page.locator('#site-menu')).toBeVisible();
		}
		await page.locator('header a[href="/seja-membro/"]').first().focus();
		await page.keyboard.press('Enter');
		await expect(page).toHaveURL(/\/seja-membro\/$/);
	});

	test('sem erros no console e sem requisições falhas nas páginas principais', async ({ page }) => {
		await installGoogleMocks(page);
		const issues = watchPageIssues(page);

		for (const path of [
			'/',
			'/pagina/2/',
			'/blog/imposto-10/',
			'/seja-membro/',
			'/politica-de-privacidade/',
		]) {
			await page.goto(path);
			await page.waitForLoadState('load');
		}

		await expectNoPageIssues(issues);
	});

	test('sem rolagem horizontal nas páginas principais', async ({ page }) => {
		await installGoogleMocks(page);

		for (const path of [
			'/',
			'/pagina/2/',
			'/blog/imposto-10/',
			'/seja-membro/',
			'/politica-de-privacidade/',
			'/blog/nao-existe/',
		]) {
			await page.goto(path);
			await expectNoHorizontalOverflow(page);
		}
	});
});
