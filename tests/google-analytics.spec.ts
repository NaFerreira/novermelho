import { test, expect } from '@playwright/test';
import {
	SERVERS,
	installGoogleMocks,
	readDataLayer,
	setDocumentVisibility,
	storeConsent,
} from './helpers';

function analyticsRequests(requests: string[]): string[] {
	return requests.filter((url) => /googletagmanager|google-analytics/.test(url));
}

test.describe('Google Analytics 4', () => {
	test('sem consentimento não carrega gtag nem faz requisição ao Analytics', async ({ page }) => {
		const mocks = await installGoogleMocks(page);
		await page.goto('/blog/imposto-10/');

		expect(analyticsRequests(mocks.requests)).toEqual([]);
		await expect(
			page.locator('script[src*="googletagmanager"], script[src*="google-analytics"]'),
		).toHaveCount(0);
		const layer = await page.evaluate(
			() => (window as unknown as { dataLayer?: unknown[] }).dataLayer ?? [],
		);
		expect(layer).toEqual([]);
	});

	test('com aceite: page_view com URL e título do artigo; tempo de leitura só com a aba visível', async ({
		page,
	}) => {
		const mocks = await installGoogleMocks(page);
		await page.clock.install({ time: new Date('2026-12-18T12:00:00Z') });
		await storeConsent(page, 'accepted');
		await page.goto('/blog/imposto-10/');

		const tabTitle = await page.title();
		expect(tabTitle).toContain('Imposto 10: teste de listagem');
		await expect(
			page.locator('script[src*="googletagmanager.com/gtag/js"][src*="G-TEST123456"]'),
		).toHaveCount(1);
		expect(mocks.requests.some((url) => url.includes('googletagmanager.com/gtag/js'))).toBe(true);

		await expect
			.poll(async () =>
				(await readDataLayer(page)).some(
					(entry) => entry[0] === 'event' && entry[1] === 'page_view',
				),
			)
			.toBe(true);

		let layer = await readDataLayer(page);
		const pageView = layer.find((entry) => entry[0] === 'event' && entry[1] === 'page_view');
		expect(pageView?.[2]).toMatchObject({
			page_location: `${SERVERS.full}/blog/imposto-10/`,
			page_title: tabTitle,
		});

		// 30 segundos com a aba visível
		await page.clock.fastForward(30_000);
		await setDocumentVisibility(page, 'hidden');
		await expect
			.poll(async () =>
				(await readDataLayer(page)).some(
					(entry) => entry[0] === 'event' && entry[1] === 'tempo_leitura_artigo',
				),
			)
			.toBe(true);

		layer = await readDataLayer(page);
		let events = layer.filter(
			(entry) => entry[0] === 'event' && entry[1] === 'tempo_leitura_artigo',
		);
		const first = events[0][2] as {
			url_artigo: string;
			titulo_artigo: string;
			tempo_segundos: number;
		};
		expect(first.tempo_segundos).toBeGreaterThanOrEqual(28);
		expect(first.tempo_segundos).toBeLessThanOrEqual(32);
		expect(first.url_artigo).toBe('/blog/imposto-10/');
		expect(first.titulo_artigo).toBe('Imposto 10: teste de listagem');

		// aba volta a ficar visível por 5 s, depois oculta; 60 s oculto não contam
		await setDocumentVisibility(page, 'visible');
		await page.clock.fastForward(5_000);
		await setDocumentVisibility(page, 'hidden');
		await expect
			.poll(async () =>
				(await readDataLayer(page)).filter(
					(entry) => entry[0] === 'event' && entry[1] === 'tempo_leitura_artigo',
				).length,
			)
			.toBe(2);
		await page.clock.fastForward(60_000);
		await setDocumentVisibility(page, 'visible');
		await page.clock.fastForward(1_000);
		await setDocumentVisibility(page, 'hidden');
		await expect
			.poll(async () =>
				(await readDataLayer(page)).filter(
					(entry) => entry[0] === 'event' && entry[1] === 'tempo_leitura_artigo',
				).length,
			)
			.toBe(3);

		layer = await readDataLayer(page);
		events = layer.filter(
			(entry) => entry[0] === 'event' && entry[1] === 'tempo_leitura_artigo',
		);
		const second = events[1][2] as { tempo_segundos: number };
		const third = events[2][2] as { tempo_segundos: number };
		expect(second.tempo_segundos).toBeGreaterThanOrEqual(4);
		expect(second.tempo_segundos).toBeLessThanOrEqual(6);
		expect(third.tempo_segundos).toBeGreaterThanOrEqual(1);
		expect(third.tempo_segundos).toBeLessThanOrEqual(2);

		// sem PII
		const serialized = JSON.stringify(layer);
		expect(serialized).not.toContain('@');
		expect(serialized.toLowerCase()).not.toContain('email');
	});

	test('com GTM configurado: só carrega gtm.js após o aceite e envia page_view e tempo de leitura ao dataLayer', async ({
		page,
	}) => {
		const mocks = await installGoogleMocks(page);
		await page.clock.install({ time: new Date('2026-12-18T12:00:00Z') });

		await page.goto(SERVERS.gtm + '/');
		expect(analyticsRequests(mocks.requests)).toEqual([]);
		await expect(page.locator('script[src*="googletagmanager.com/gtm.js"]')).toHaveCount(0);

		await page.getByRole('button', { name: 'Aceitar' }).click();
		await expect(page.locator('[data-cookie-banner]')).toBeHidden();
		await page.waitForLoadState('load');

		await expect(
			page.locator('script[src*="googletagmanager.com/gtm.js"][src*="GTM-TEST1234"]'),
		).toHaveCount(1);
		await expect(page.locator('script[src*="googletagmanager.com/gtag/js"]')).toHaveCount(0);
		expect(mocks.requests.some((url) => url.includes('googletagmanager.com/gtm.js'))).toBe(true);
		expect(mocks.requests.some((url) => url.includes('gtag/js'))).toBe(false);

		await page.goto(SERVERS.gtm + '/blog/imposto-10/');
		const tabTitle = await page.title();
		await expect
			.poll(async () =>
				(await readDataLayer(page)).some(
					(entry) => entry[0] === 'event' && entry[1] === 'page_view',
				),
			)
			.toBe(true);
		const layer = await readDataLayer(page);
		const pageView = layer.find((entry) => entry[0] === 'event' && entry[1] === 'page_view');
		expect(pageView?.[2]).toMatchObject({
			page_location: `${SERVERS.gtm}/blog/imposto-10/`,
			page_title: tabTitle,
		});

		await page.clock.fastForward(30_000);
		await setDocumentVisibility(page, 'hidden');
		await expect
			.poll(async () =>
				(await readDataLayer(page)).some(
					(entry) => entry[0] === 'event' && entry[1] === 'tempo_leitura_artigo',
				),
			)
			.toBe(true);
		const reading = (await readDataLayer(page)).find(
			(entry) => entry[0] === 'event' && entry[1] === 'tempo_leitura_artigo',
		);
		expect((reading?.[2] as { tempo_segundos: number }).tempo_segundos).toBeGreaterThanOrEqual(28);
		expect((reading?.[2] as { tempo_segundos: number }).tempo_segundos).toBeLessThanOrEqual(32);
	});

	test('com PUBLIC_GA_ID ausente (servidor plain), aceitar não carrega GA', async ({ page }) => {
		const mocks = await installGoogleMocks(page);
		await page.goto(SERVERS.plain + '/');

		await page.getByRole('button', { name: 'Aceitar' }).click();
		await expect(page.locator('[data-cookie-banner]')).toBeHidden();
		await page.waitForLoadState('load');

		expect(analyticsRequests(mocks.requests)).toEqual([]);
		await expect(page.locator('script[src*="googletagmanager"]')).toHaveCount(0);
		const layer = await page.evaluate(
			() => (window as unknown as { dataLayer?: unknown[] }).dataLayer ?? [],
		);
		expect(layer).toEqual([]);
	});

	test('bloqueio do script de GA não quebra a leitura nem gera exceção', async ({ page }) => {
		await page.route(/googletagmanager\.com|google-analytics\.com|googlesyndication\.com/, (route) =>
			route.abort('failed'),
		);
		const pageErrors: string[] = [];
		page.on('pageerror', (error) => pageErrors.push(error.message));

		await storeConsent(page, 'accepted');
		await page.goto('/blog/imposto-10/');

		await expect(page.locator('article[data-article] h1')).toHaveText('Imposto 10: teste de listagem');
		await expect(page.locator('article[data-article]')).toContainText('Conteudo de teste do artigo');
		expect(pageErrors).toEqual([]);
	});
});
