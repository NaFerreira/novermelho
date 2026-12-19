import { test, expect } from '@playwright/test';
import { SERVERS, installGoogleMocks } from './helpers';

const CARD = '[data-posts-grid] article.post-card';

test.describe('Listagem, paginação e categorias', () => {
	test('home: 9 thumbs ordenados do mais recente, com capa, categoria, título e resumo', async ({
		page,
	}) => {
		await installGoogleMocks(page);
		await page.goto('/');

		await expect(page.locator(CARD)).toHaveCount(9);
		const first = page.locator(CARD).first();
		await expect(first).toContainText('Imposto 10: teste de listagem');
		await expect(first).toContainText('Impostos');
		await expect(first).toContainText('Resumo de teste do artigo Imposto 10.');
		await expect(first.locator('a')).toHaveAttribute('href', '/blog/imposto-10/');
		await expect(first.locator('img')).toHaveAttribute('alt', 'Grafico simples de despesas');

		const second = page.locator(CARD).nth(1);
		await expect(second).toContainText('Imposto 9: teste de listagem');
		await expect(second.locator('img')).toHaveCount(0);

		await expect(page.locator('[data-posts-grid]')).not.toContainText('rascunho');
		await expect(page.locator('[data-pagination]')).toBeVisible();
		await expect(page.locator('[data-pagination] [aria-current="page"]')).toHaveText('1');
		await expect(page.locator('[data-page-prev]')).toHaveAttribute('aria-disabled', 'true');
		await expect(page.locator('[data-page-next]')).toBeVisible();
	});

	test('paginação: próxima, anterior e página 3 com 1 item; total de 19 publicados', async ({
		page,
	}) => {
		await installGoogleMocks(page);
		await page.goto('/');
		const visited: string[] = [];
		for (const href of await page.locator(`${CARD} a`).evaluateAll((links) =>
			links.map((link) => link.getAttribute('href') ?? ''),
		)) {
			visited.push(href);
		}

		await page.locator('[data-page-next]').click();
		await expect(page).toHaveURL(/\/pagina\/2\/$/);
		await expect(page.locator(CARD)).toHaveCount(9);
		await expect(page.locator(CARD).first()).toContainText('Imposto 1: teste de listagem');
		await expect(page.locator('[data-pagination] [aria-current="page"]')).toHaveText('2');
		for (const href of await page.locator(`${CARD} a`).evaluateAll((links) =>
			links.map((link) => link.getAttribute('href') ?? ''),
		)) {
			visited.push(href);
		}

		await page.locator('[data-page-prev]').click();
		await expect(page).toHaveURL(SERVERS.full + '/');
		await expect(page.locator(CARD)).toHaveCount(9);
		await expect(page.locator(CARD).first()).toContainText('Imposto 10: teste de listagem');

		await page.goto('/pagina/2/');
		await expect(page.locator(CARD)).toHaveCount(9);
		await expect(page.locator('[data-pagination] [aria-current="page"]')).toHaveText('2');

		await page.locator('[data-page-next]').click();
		await expect(page).toHaveURL(/\/pagina\/3\/$/);
		await expect(page.locator(CARD)).toHaveCount(1);
		await expect(page.locator(CARD).first()).toContainText('Curiosidade 1: teste de listagem');
		await expect(page.locator('[data-page-next]')).toHaveAttribute('aria-disabled', 'true');
		await expect(page.locator('[data-pagination] [aria-current="page"]')).toHaveText('3');
		for (const href of await page.locator(`${CARD} a`).evaluateAll((links) =>
			links.map((link) => link.getAttribute('href') ?? ''),
		)) {
			visited.push(href);
		}

		await page.reload();
		await expect(page.locator(CARD)).toHaveCount(1);
		await expect(page.locator(CARD).first()).toContainText('Curiosidade 1: teste de listagem');

		const unique = [...new Set(visited)];
		expect(unique).toHaveLength(19);
		expect(unique).toContain('/blog/curiosidade-01/');
		expect(unique).toContain('/blog/imposto-01/');
		expect(unique.join(' ')).not.toContain('rascunho');
	});

	test('página inexistente retorna 404', async ({ page }) => {
		await installGoogleMocks(page);
		const response = await page.goto('/pagina/99/');
		expect(response?.status()).toBe(404);
		await expect(page.locator('main a[href="/"]').first()).toBeVisible();
	});

	test('filtro de categoria: opções, URL, paginação filtrada, reload e voltar', async ({ page }) => {
		await installGoogleMocks(page);
		await page.goto('/');

		const select = page.locator('select[data-category-filter]');
		await expect(select.locator('option')).toHaveText([
			'Todas',
			'Curiosidades',
			'Impostos',
			'Como funciona',
		]);
		await expect(select).toHaveValue('');

		await select.selectOption('impostos');
		await expect(page).toHaveURL(SERVERS.full + '/?categoria=impostos');
		await expect(page.locator(CARD)).toHaveCount(9);
		for (const card of await page.locator(CARD).all()) {
			await expect(card).toContainText('Impostos');
		}
		await expect(page.locator('[data-pagination]')).toBeVisible();
		await expect(page.locator('[data-pagination] [aria-current="page"]')).toHaveText('1');

		await page.locator('[data-page-next]').click();
		await expect(page).toHaveURL(SERVERS.full + '/?categoria=impostos&pagina=2');
		await expect(page.locator(CARD)).toHaveCount(1);
		await expect(page.locator(CARD).first()).toContainText('Imposto 1: teste de listagem');

		await page.reload();
		await expect(select).toHaveValue('impostos');
		await expect(page.locator(CARD)).toHaveCount(1);
		await expect(page.locator(CARD).first()).toContainText('Imposto 1: teste de listagem');

		await page.goBack();
		await expect(page.locator(CARD)).toHaveCount(9);

		await page.goBack();
		await expect(page).toHaveURL(SERVERS.full + '/');
		await expect(select).toHaveValue('');
		await expect(page.locator(CARD)).toHaveCount(9);

		await select.selectOption('curiosidades');
		await expect(page).toHaveURL(SERVERS.full + '/?categoria=curiosidades');
		await expect(page.locator(CARD)).toHaveCount(9);
		await expect(page.locator('[data-pagination]')).toBeHidden();

		// trocar de categoria a partir de /pagina/2/ volta para a página 1 na home
		await page.goto('/pagina/2/');
		await select.selectOption('impostos');
		await expect(page).toHaveURL(SERVERS.full + '/?categoria=impostos');
		await expect(page.locator(CARD)).toHaveCount(9);
		await expect(page.locator('[data-pagination] [aria-current="page"]')).toHaveText('1');
	});

	test('categoria vazia, categoria inválida e home sem artigos', async ({ page }) => {
		await installGoogleMocks(page);
		await page.goto('/');

		const select = page.locator('select[data-category-filter]');
		await select.selectOption('como-funciona');
		await expect(page).toHaveURL(SERVERS.full + '/?categoria=como-funciona');
		await expect(page.locator(CARD)).toHaveCount(0);
		await expect(page.locator('[data-empty-state]')).toBeVisible();
		await expect(page.locator('[data-empty-state]')).toHaveText('Nenhum artigo nesta categoria.');
		await expect(page.locator('[data-pagination]')).toBeHidden();
		await expect(select).toBeVisible();
		await expect(page.locator('[data-ad-slot]:visible')).toHaveCount(0);

		await page.goto('/?categoria=nao-existe');
		await expect(select).toHaveValue('');
		await expect(page.locator(CARD)).toHaveCount(9);
		await expect(page.locator('[data-empty-state]')).toBeHidden();

		const response = await page.goto(SERVERS.empty + '/');
		expect(response?.status()).toBe(200);
		await expect(page.locator(CARD)).toHaveCount(0);
		await expect(page.locator('[data-empty-state]')).toBeVisible();
		await expect(page.locator('[data-empty-state]')).toHaveText('Nenhum artigo publicado ainda.');
		await expect(page.locator('[data-pagination]')).toBeHidden();
		await expect(page.locator('[data-ad-slot]:visible')).toHaveCount(0);
	});
});
