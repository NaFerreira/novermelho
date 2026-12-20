import { test, expect, type Page } from '@playwright/test';
import { expectNoHorizontalOverflow, installGoogleMocks } from './helpers';

const ORIGIN = 'https://novermelho.blog.naferreira.com.br';
const AUTHOR = 'Natan Borges Ferreira';

async function readJsonLd(page: Page): Promise<Array<Record<string, any>>> {
	const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
	return blocks.flatMap((text) => {
		const parsed = JSON.parse(text) as Record<string, any> | Array<Record<string, any>>;
		return Array.isArray(parsed) ? parsed : [parsed];
	});
}

test.describe('SEO técnico', () => {
	test('home: canonical, robots, Open Graph, Twitter, favicons e dados estruturados', async ({
		page,
	}) => {
		await installGoogleMocks(page);
		await page.goto('/');

		await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR');
		await expect(page).toHaveTitle('novermelho: finanças pessoais em português claro');
		const description = await page.locator('meta[name="description"]').getAttribute('content');
		expect(description?.length ?? 0).toBeGreaterThanOrEqual(50);
		expect(description?.length ?? 0).toBeLessThanOrEqual(160);

		const robots = await page.locator('meta[name="robots"]').getAttribute('content');
		expect(robots).toContain('index, follow');
		expect(robots).toContain('max-image-preview:large');
		await expect(page.locator('meta[name="author"]')).toHaveAttribute('content', AUTHOR);
		await expect(page.locator('meta[name="google-site-verification"]')).toHaveAttribute(
			'content',
			'diWXhjWZzqNv7fvy3TwjTBXo2BK5SGrhPgWL257gMwY',
		);

		await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `${ORIGIN}/`);
		await expect(page.locator('meta[property="og:type"]')).toHaveAttribute('content', 'website');
		await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', `${ORIGIN}/`);
		await expect(page.locator('meta[property="og:site_name"]')).toHaveAttribute('content', 'novermelho');
		await expect(page.locator('meta[property="og:locale"]')).toHaveAttribute('content', 'pt_BR');
		await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
			'content',
			`${ORIGIN}/og-default.png`,
		);
		await expect(page.locator('meta[property="og:image:width"]')).toHaveAttribute('content', '1200');
		await expect(page.locator('meta[property="og:image:height"]')).toHaveAttribute('content', '630');
		expect(await page.locator('meta[property="og:image:alt"]').getAttribute('content')).toBeTruthy();
		await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
			'content',
			'summary_large_image',
		);
		await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute(
			'content',
			`${ORIGIN}/og-default.png`,
		);
		expect(await page.locator('meta[name="twitter:image:alt"]').getAttribute('content')).toBeTruthy();

		await expect(page.locator('link[rel="icon"][type="image/svg+xml"]')).toHaveAttribute(
			'href',
			'/favicon.svg',
		);
		await expect(page.locator('link[rel="icon"][sizes="32x32"]')).toHaveAttribute('href', '/favicon.ico');
		await expect(page.locator('link[rel="apple-touch-icon"]')).toHaveAttribute(
			'href',
			'/apple-touch-icon.png',
		);
		await expect(page.locator('link[rel="sitemap"]')).toHaveAttribute('href', '/sitemap-index.xml');
		await expect(page.locator('link[rel="alternate"][type="application/rss+xml"]')).toHaveAttribute(
			'href',
			`${ORIGIN}/rss.xml`,
		);

		const blocks = await readJsonLd(page);
		const graph = blocks.find((block) => Array.isArray(block['@graph']))['@graph'] as Array<
			Record<string, any>
		>;
		const organization = graph.find((node) => node['@type'] === 'Organization');
		expect(organization?.name).toBe('novermelho');
		expect(organization?.logo?.url).toBe(`${ORIGIN}/logo.png`);
		const website = graph.find((node) => node['@type'] === 'WebSite');
		expect(website?.url).toBe(`${ORIGIN}/`);
		expect(website?.inLanguage).toBe('pt-BR');
		expect(website?.publisher?.['@id']).toBe(`${ORIGIN}/#organization`);

		const blog = blocks.find((block) => block['@type'] === 'Blog');
		expect(blog?.url).toBe(`${ORIGIN}/`);
		expect(blog?.inLanguage).toBe('pt-BR');
		expect(Array.isArray(blog?.blogPost)).toBe(true);
		expect(blog?.blogPost).toHaveLength(9);
		expect(blog?.blogPost?.[0]?.url).toBe(`${ORIGIN}/blog/imposto-10/`);
	});

	test('artigo: canonical, Open Graph de artigo, autor e BlogPosting + BreadcrumbList', async ({
		page,
	}) => {
		await installGoogleMocks(page);
		await page.goto('/blog/imposto-10/');

		const canonical = `${ORIGIN}/blog/imposto-10/`;
		await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR');
		await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', canonical);
		const robots = await page.locator('meta[name="robots"]').getAttribute('content');
		expect(robots).toContain('index, follow');
		expect(robots).toContain('max-image-preview:large');

		await expect(page.locator('meta[property="og:type"]')).toHaveAttribute('content', 'article');
		await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', canonical);
		const ogImage = await page.locator('meta[property="og:image"]').getAttribute('content');
		expect(ogImage).toMatch(
			/^https:\/\/novermelho\.blog\.naferreira\.com\.br\/_astro\/.+\.(jpg|jpeg|png|webp)$/,
		);
		await expect(page.locator('meta[property="og:image:width"]')).toHaveAttribute('content', /^\d+$/);
		await expect(page.locator('meta[property="og:image:height"]')).toHaveAttribute('content', /^\d+$/);
		await expect(page.locator('meta[property="og:image:alt"]')).toHaveAttribute(
			'content',
			'Grafico simples de despesas',
		);

		const published = await page
			.locator('meta[property="article:published_time"]')
			.getAttribute('content');
		expect(published).toMatch(/^2026-03-10T/);
		const modified = await page
			.locator('meta[property="article:modified_time"]')
			.getAttribute('content');
		expect(modified).toMatch(/^2026-03-10T/);
		await expect(page.locator('meta[property="article:section"]')).toHaveAttribute(
			'content',
			'Impostos',
		);
		await expect(page.locator('meta[property="article:author"]')).toHaveAttribute(
			'content',
			`${ORIGIN}/sobre/`,
		);

		const byline = page.locator('article a[rel="author"]');
		await expect(byline).toHaveText(AUTHOR);
		await expect(byline).toHaveAttribute('href', '/sobre/');

		const blocks = await readJsonLd(page);
		const post = blocks.find((block) => block['@type'] === 'BlogPosting');
		expect(post?.['@context']).toBe('https://schema.org');
		expect(post?.headline).toBe('Imposto 10: teste de listagem');
		expect(post?.description).toBe('Resumo de teste do artigo Imposto 10.');
		expect(post?.url).toBe(canonical);
		expect(post?.mainEntityOfPage?.['@id']).toBe(canonical);
		expect(post?.inLanguage).toBe('pt-BR');
		expect(post?.isAccessibleForFree).toBe(true);
		expect(post?.datePublished).toMatch(/^2026-03-10T/);
		expect(post?.dateModified).toMatch(/^2026-03-10T/);
		expect(post?.articleSection).toBe('Impostos');
		expect(post?.author?.name).toBe(AUTHOR);
		expect(post?.author?.url).toBe(`${ORIGIN}/sobre/`);
		expect(post?.publisher?.name).toBe('novermelho');
		expect(post?.publisher?.logo?.url).toBe(`${ORIGIN}/logo.png`);
		expect(Array.isArray(post?.image)).toBe(true);
		expect(post?.image?.[0]?.url).toBe(ogImage);

		const breadcrumb = blocks.find((block) => block['@type'] === 'BreadcrumbList');
		expect(breadcrumb?.itemListElement).toHaveLength(3);
		expect(breadcrumb?.itemListElement[0]).toMatchObject({
			'@type': 'ListItem',
			position: 1,
			name: 'Home',
			item: `${ORIGIN}/`,
		});
		expect(breadcrumb?.itemListElement[1]).toMatchObject({
			'@type': 'ListItem',
			position: 2,
			name: 'Impostos',
			item: `${ORIGIN}/categoria/impostos/`,
		});
		expect(breadcrumb?.itemListElement[2]).toMatchObject({
			'@type': 'ListItem',
			position: 3,
			name: 'Imposto 10: teste de listagem',
			item: canonical,
		});
	});

	test('artigo sem capa usa a imagem OG padrão', async ({ page }) => {
		await installGoogleMocks(page);
		await page.goto('/blog/curiosidade-01/');
		await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
			'content',
			`${ORIGIN}/og-default.png`,
		);
		await expect(page.locator('meta[property="og:image:width"]')).toHaveAttribute('content', '1200');
		await expect(page.locator('meta[property="og:image:height"]')).toHaveAttribute('content', '630');
	});

	test('seoTitle curto vale para title/OG/Twitter; H1 e headline mantêm o título completo; keywords no JSON-LD', async ({
		page,
	}) => {
		await installGoogleMocks(page);
		await page.goto('/blog/curiosidade-01/');

		const expectedTitle = 'Curiosidade 1: guia de teste | novermelho';
		expect(expectedTitle.length).toBeLessThanOrEqual(60);
		await expect(page).toHaveTitle(expectedTitle);
		await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', expectedTitle);
		await expect(page.locator('meta[name="twitter:title"]')).toHaveAttribute('content', expectedTitle);
		await expect(page.locator('article h1')).toHaveText('Curiosidade 1: teste de listagem');

		const blocks = await readJsonLd(page);
		const post = blocks.find((block) => block['@type'] === 'BlogPosting');
		expect(post?.headline).toBe('Curiosidade 1: teste de listagem');
		expect(post?.keywords).toBe('curiosidade teste, guia de teste');
	});

	test('página de categoria: title, description, canonical, H1, breadcrumb, cards, outras editorias e JSON-LD', async ({
		page,
	}) => {
		await installGoogleMocks(page);
		const response = await page.goto('/categoria/impostos/');
		expect(response?.status()).toBe(200);

		await expect(page).toHaveTitle('Impostos | novermelho');
		await expect(page.locator('meta[name="description"]')).toHaveAttribute(
			'content',
			'Artigos de Impostos do novermelho: finanças pessoais em português claro, sem economês.',
		);
		await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
			'href',
			`${ORIGIN}/categoria/impostos/`,
		);
		await expect(page.locator('h1')).toHaveText('Impostos');

		const breadcrumb = page.locator('nav[aria-label="Trilha de navegação"]');
		await expect(breadcrumb.locator('a[href="/"]')).toHaveText('Home');
		await expect(breadcrumb).toContainText('Impostos');

		const cards = page.locator('[data-posts-grid] article.post-card');
		expect(await cards.count()).toBeGreaterThan(0);
		const hrefs = await cards.locator('a').evaluateAll((links) =>
			links.map((link) => link.getAttribute('href') ?? ''),
		);
		for (const href of hrefs) {
			expect(href).toMatch(/^\/blog\/imposto-\d+\/$/);
		}

		await expect(page.locator('.category-links a[href="/categoria/curiosidades/"]')).toBeVisible();

		await expectNoHorizontalOverflow(page);

		const blocks = await readJsonLd(page);
		const collection = blocks.find((block) => block['@type'] === 'CollectionPage');
		expect(collection?.url).toBe(`${ORIGIN}/categoria/impostos/`);
		expect(collection?.inLanguage).toBe('pt-BR');
		const breadcrumbLd = blocks.find((block) => block['@type'] === 'BreadcrumbList');
		expect(breadcrumbLd?.itemListElement).toHaveLength(2);
		expect(breadcrumbLd?.itemListElement[1]).toMatchObject({
			position: 2,
			name: 'Impostos',
			item: `${ORIGIN}/categoria/impostos/`,
		});
	});

	test('sobre: página indexável com AboutPage/Person e contato', async ({ page }) => {
		await installGoogleMocks(page);
		const response = await page.goto('/sobre/');
		expect(response?.status()).toBe(200);
		await expect(page.locator('h1')).toHaveText('Sobre o novermelho');
		await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `${ORIGIN}/sobre/`);
		const robots = await page.locator('meta[name="robots"]').getAttribute('content');
		expect(robots).toContain('index, follow');
		await expect(page.locator('main a[href="mailto:contato@example.com"]')).toHaveText(
			'contato@example.com',
		);
		await expect(page.locator('footer a[href="/sobre/"]')).toBeVisible();

		const blocks = await readJsonLd(page);
		const about = blocks.find((block) => block['@type'] === 'AboutPage');
		expect(about?.url).toBe(`${ORIGIN}/sobre/`);
		expect(about?.mainEntity?.['@type']).toBe('Person');
		expect(about?.mainEntity?.name).toBe(AUTHOR);
		expect(about?.mainEntity?.email).toBe('contato@example.com');
	});

	test('404 é noindex e não possui canonical', async ({ page }) => {
		await installGoogleMocks(page);
		await page.goto('/blog/nao-existe/');
		const robots = await page.locator('meta[name="robots"]').getAttribute('content');
		expect(robots).toContain('noindex, follow');
		await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
	});

	test('robots.txt, sitemap e RSS coerentes com o domínio de produção', async ({ request }) => {
		const robots = await request.get('/robots.txt');
		expect(robots.status()).toBe(200);
		const robotsText = await robots.text();
		expect(robotsText).toContain('User-agent: *');
		expect(robotsText).toContain('Allow: /');
		expect(robotsText).toContain(`Sitemap: ${ORIGIN}/sitemap-index.xml`);

		const index = await request.get('/sitemap-index.xml');
		expect(index.status()).toBe(200);
		const indexXml = await index.text();
		const sitemapMatch = indexXml.match(/<loc>([^<]+sitemap-\d+\.xml)<\/loc>/);
		expect(sitemapMatch).toBeTruthy();
		const fileName = sitemapMatch![1].split('/').pop();
		const sitemap = await request.get(`/${fileName}`);
		expect(sitemap.status()).toBe(200);
		const sitemapXml = await sitemap.text();
		expect(sitemapXml).toContain(`<loc>${ORIGIN}/</loc>`);
		expect(sitemapXml).toContain(`<loc>${ORIGIN}/blog/imposto-10/</loc>`);
		expect(sitemapXml).toContain(`<loc>${ORIGIN}/sobre/</loc>`);
		expect(sitemapXml).toContain(`<loc>${ORIGIN}/politica-de-privacidade/</loc>`);
		expect(sitemapXml).toContain(`<loc>${ORIGIN}/categoria/impostos/</loc>`);
		const articleEntry =
			sitemapXml.match(/<url>[\s\S]*?<loc>[^<]*\/blog\/imposto-10\/<\/loc>[\s\S]*?<\/url>/)?.[0] ??
			'';
		expect(articleEntry).toContain('<lastmod>2026-03-10T00:00:00.000Z</lastmod>');
		expect(sitemapXml).not.toContain('imposto-rascunho');
		expect(sitemapXml).not.toContain('/404');

		const rss = await request.get('/rss.xml');
		expect(rss.status()).toBe(200);
		const rssXml = await rss.text();
		expect(rssXml).toContain('<language>pt-BR</language>');
		expect(rssXml).toContain(`<link>${ORIGIN}/blog/imposto-10/</link>`);
		expect(rssXml).not.toContain('imposto-rascunho');
	});

	test('favicons, logo e imagem social padrão respondem 200', async ({ request }) => {
		for (const asset of [
			'/favicon.svg',
			'/favicon.ico',
			'/apple-touch-icon.png',
			'/logo.png',
			'/og-default.png',
		]) {
			const response = await request.get(asset);
			expect(response.status(), asset).toBe(200);
			expect((await response.body()).length, asset).toBeGreaterThan(100);
		}
	});
});
