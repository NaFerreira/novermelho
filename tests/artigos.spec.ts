import { test, expect } from '@playwright/test';
import { installGoogleMocks } from './helpers';

test.describe('Artigos', () => {
	test('página própria do artigo: título, data em pt-BR, categoria, capa com alt, conteúdo e volta', async ({
		page,
	}) => {
		await installGoogleMocks(page);
		const response = await page.goto('/blog/imposto-10/');
		expect(response?.status()).toBe(200);

		await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR');
		await expect(page.locator('article[data-article] h1')).toHaveText('Imposto 10: teste de listagem');
		await expect(page.locator('article[data-article] [data-article-category]')).toHaveText('Impostos');

		const time = page.locator('article[data-article] time').first();
		await expect(time).toHaveAttribute('datetime', /2026-03-10/);
		await expect(time).toContainText(/10 de março de 2026/i);

		const cover = page.locator('article[data-article] img').first();
		await expect(cover).toBeVisible();
		await expect(cover).toHaveAttribute('alt', 'Grafico simples de despesas');

		await expect(page.locator('article[data-article]')).toContainText('Conteudo de teste do artigo');
		await expect(page.locator('article[data-article]')).toContainText('Subtitulo de teste');

		const breadcrumb = page.locator('article[data-article] header nav[aria-label="Trilha de navegação"]');
		await expect(breadcrumb).toBeVisible();
		await expect(breadcrumb.locator('a[href="/"]')).toHaveText('Home');
		await expect(breadcrumb.locator('a[href="/categoria/impostos/"]')).toHaveText('Impostos');
		await expect(breadcrumb).toContainText('Imposto 10: teste de listagem');
	});

	test('artigo mostra até 3 links internos em Leia também, sem repetir o próprio artigo', async ({
		page,
		request,
	}) => {
		await installGoogleMocks(page);
		await page.goto('/blog/imposto-10/');

		const related = page.locator('[data-related-posts]');
		await expect(related).toBeVisible();
		await expect(related.locator('#related-posts-title')).toHaveText('Leia também');
		const cards = related.locator('article.post-card');
		await expect(cards).toHaveCount(3);
		await expect(related.locator('a[href="/blog/imposto-10/"]')).toHaveCount(0);

		const hrefs = await cards.locator('a').evaluateAll((links) =>
			links.map((link) => link.getAttribute('href') ?? ''),
		);
		for (const href of hrefs) {
			expect(href).toMatch(/^\/blog\/[a-z0-9-]+\/$/);
			const response = await request.get(href);
			expect(response.status(), `link relacionado ${href}`).toBe(200);
		}
	});

	test('metadados: title com o título do artigo, description, canonical, og e twitter', async ({
		page,
	}) => {
		await installGoogleMocks(page);
		await page.goto('/blog/imposto-10/');

		await expect(page).toHaveTitle(/Imposto 10: teste de listagem/);
		await expect(page.locator('meta[name="description"]')).toHaveAttribute(
			'content',
			'Resumo de teste do artigo Imposto 10.',
		);
		const canonical = await page.locator('link[rel="canonical"]').getAttribute('href');
		expect(canonical).toMatch(/^https:\/\/novermelho\.blog\.naferreira\.com\.br\/blog\/imposto-10\/?$/);
		await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
			'content',
			/Imposto 10: teste de listagem/,
		);
		await expect(page.locator('meta[property="og:type"]')).toHaveAttribute('content', 'article');
		await expect(page.locator('meta[property="og:image"]')).toHaveCount(1);
		await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
			'content',
			'summary_large_image',
		);
	});

	test('artigo sem capa continua completo e sem imagem quebrada', async ({ page }) => {
		await installGoogleMocks(page);
		await page.goto('/blog/curiosidade-01/');

		await expect(page.locator('article[data-article] h1')).toHaveText('Curiosidade 1: teste de listagem');
		await expect(page.locator('article[data-article] [data-article-category]')).toHaveText('Curiosidades');
		await expect(page.locator('article[data-article] time').first()).toContainText(/1 de fevereiro de 2026/i);
		await expect(page.locator('article[data-article] img')).toHaveCount(0);
		await expect(page.locator('article[data-article]')).toContainText('Conteudo de teste do artigo');
	});

	test('rascunho e artigo inexistente retornam 404 com link para a home e sem anúncio', async ({
		page,
	}) => {
		await installGoogleMocks(page);

		for (const path of ['/blog/imposto-rascunho/', '/blog/nao-existe/']) {
			const response = await page.goto(path);
			expect(response?.status(), `status de ${path}`).toBe(404);
			await expect(page.locator('main')).toContainText(/não encontrad/i);
			await expect(page.locator('main a[href="/"]').first()).toBeVisible();
			await expect(page.locator('[data-ad-slot]')).toHaveCount(0);
		}
	});

	test('artigo termina com chamada destacada para apoiar o blog', async ({ page }) => {
		await installGoogleMocks(page);
		await page.goto('/blog/imposto-10/');

		const cta = page.locator('[data-support-cta]');
		await expect(cta).toBeVisible();
		await expect(cta.locator('h2')).toContainText('Muito obrigado');
		await expect(cta).toContainText('cafézinho');
		await expect(cta).toContainText('custos do blog');
		await expect(cta.getByRole('link', { name: 'Me pague um cafézinho' })).toHaveAttribute(
			'href',
			'/seja-membro/',
		);

		const bodyBox = await page.locator('[data-article-body]').boundingBox();
		const ctaBox = await cta.boundingBox();
		expect(bodyBox).not.toBeNull();
		expect(ctaBox).not.toBeNull();
		expect(ctaBox!.y).toBeGreaterThan(bodyBox!.y + bodyBox!.height - 1);
	});

	test('links externos no artigo abrem em nova aba com rel seguro e sem âncoras aninhadas', async ({
		page,
	}) => {
		await installGoogleMocks(page);
		await page.goto('/blog/imposto-10/');

		const link = page.locator('article[data-article] a[href="https://example.org/artigo"]');
		await expect(link).toHaveCount(1);
		await expect(link).toHaveAttribute('target', '_blank');
		const rel = (await link.getAttribute('rel')) ?? '';
		expect(rel).toContain('noopener');
		expect(rel).toContain('noreferrer');
		await expect(page.locator('article[data-article] a a')).toHaveCount(0);
	});

	test('RSS lista apenas os artigos publicados', async ({ request }) => {
		const response = await request.get('/rss.xml');
		expect(response.status()).toBe(200);
		const xml = await response.text();

		expect(xml).toContain('/blog/imposto-10/');
		expect(xml).toContain('/blog/curiosidade-01/');
		expect(xml).not.toContain('imposto-rascunho');
		expect((xml.match(/<item>/g) ?? []).length).toBe(19);
	});
});
