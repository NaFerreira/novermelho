import { test, expect } from '@playwright/test';
import {
	SERVERS,
	TEST_IDS,
	installGoogleMocks,
	readStoredConsent,
	storeConsent,
} from './helpers';

const ANALYTICS_SCRIPT = 'script[src*="googletagmanager.com"], script[src*="google-analytics.com"]';
const ADSENSE_SCRIPT = `script[src*="googlesyndication.com/pagead/js/adsbygoogle.js"][src*="client=${TEST_IDS.adsenseClient}"]`;

function analyticsRequests(requests: string[]): string[] {
	return requests.filter((url) => /googletagmanager|google-analytics/.test(url));
}

test.describe('Consentimento de cookies (LGPD)', () => {
	test('banner sem pré-seleção, botões de igual destaque, AdSense carregado e Analytics bloqueado antes do aceite', async ({
		page,
	}) => {
		const mocks = await installGoogleMocks(page);
		await page.goto('/');

		const banner = page.locator('[data-cookie-banner]');
		await expect(banner).toBeVisible();

		const accept = banner.getByRole('button', { name: 'Aceitar' });
		const reject = banner.getByRole('button', { name: 'Recusar' });
		await expect(accept).toBeVisible();
		await expect(reject).toBeVisible();

		const styles = await Promise.all(
			[accept, reject].map((button) =>
				button.evaluate((element) => {
					const style = getComputedStyle(element);
					const rect = element.getBoundingClientRect();
					return {
						background: style.backgroundColor,
						color: style.color,
						fontWeight: style.fontWeight,
						border: `${style.borderTopWidth} ${style.borderTopStyle} ${style.borderTopColor}`,
						height: rect.height,
						width: rect.width,
					};
				}),
			),
		);
		expect(styles[0].background).toBe(styles[1].background);
		expect(styles[0].color).toBe(styles[1].color);
		expect(styles[0].fontWeight).toBe(styles[1].fontWeight);
		expect(styles[0].border).toBe(styles[1].border);
		expect(Math.abs(styles[0].height - styles[1].height)).toBeLessThanOrEqual(1);
		expect(Math.abs(styles[0].width - styles[1].width)).toBeLessThanOrEqual(1);

		await expect(banner.locator('input[type="checkbox"], input[type="radio"]')).toHaveCount(0);
		await expect(banner.locator('a[href="/politica-de-privacidade/"]')).toBeVisible();
		await expect(banner).toContainText('Google AdSense');
		await expect(banner).toContainText('Google Analytics');

		await expect(page.locator(ADSENSE_SCRIPT)).toHaveCount(1);
		await expect(page.locator(ANALYTICS_SCRIPT)).toHaveCount(0);
		await expect(page.locator('[data-ad-slot][data-ad-position="home"]')).toBeVisible();
		expect(mocks.requests.some((url) => url.includes('adsbygoogle.js'))).toBe(true);
		expect(analyticsRequests(mocks.requests)).toEqual([]);
	});

	test('recusar grava escolha versionada, recarrega sem Analytics e preferências reabrem o banner', async ({
		page,
	}) => {
		const mocks = await installGoogleMocks(page);
		await page.goto('/');

		await page.getByRole('button', { name: 'Recusar' }).click();
		await expect(page.locator('[data-cookie-banner]')).toBeHidden();
		await page.waitForLoadState('load');

		const stored = (await readStoredConsent(page)) as {
			choice: string;
			version: number;
			decidedAt: string;
		};
		expect(stored.choice).toBe('rejected');
		expect(stored.version).toBe(1);
		expect(Number.isNaN(Date.parse(stored.decidedAt))).toBe(false);
		expect(analyticsRequests(mocks.requests)).toEqual([]);
		expect(mocks.requests.some((url) => url.includes('adsbygoogle.js'))).toBe(true);
		await expect(page.locator(ANALYTICS_SCRIPT)).toHaveCount(0);
		await expect(page.locator(ADSENSE_SCRIPT)).toHaveCount(1);

		await page.locator('footer [data-cookie-preferences]').click();
		await expect(page.locator('[data-cookie-banner]')).toBeVisible();
		await expect(
			page.locator('[data-cookie-banner] input[type="checkbox"], [data-cookie-banner] input[type="radio"]'),
		).toHaveCount(0);
		await expect(page.locator('[data-cookie-banner] [data-consent-choice="accepted"]')).toBeVisible();
		await expect(page.locator('[data-cookie-banner] [data-consent-choice="rejected"]')).toBeVisible();
	});

	test('aceitar grava a escolha e carrega o GA4; AdSense já estava presente', async ({ page }) => {
		const mocks = await installGoogleMocks(page);
		await page.goto('/');

		await expect(page.locator(ADSENSE_SCRIPT)).toHaveCount(1);
		await expect(page.locator(ANALYTICS_SCRIPT)).toHaveCount(0);
		expect(analyticsRequests(mocks.requests)).toEqual([]);

		await page.getByRole('button', { name: 'Aceitar' }).click();
		await expect(page.locator('[data-cookie-banner]')).toBeHidden();
		await page.waitForLoadState('load');

		const stored = (await readStoredConsent(page)) as { choice: string; version: number };
		expect(stored.choice).toBe('accepted');
		expect(stored.version).toBe(1);

		await expect(
			page.locator('script[src*="googletagmanager.com/gtag/js"][src*="G-TEST123456"]'),
		).toHaveCount(1);
		await expect(page.locator(ADSENSE_SCRIPT)).toHaveCount(1);
		expect(mocks.requests.some((url) => url.includes('googletagmanager.com/gtag/js'))).toBe(true);
		expect(mocks.requests.some((url) => url.includes('adsbygoogle.js'))).toBe(true);
		await expect(page.locator('[data-ad-slot][data-ad-position="home"]')).toBeVisible();
	});

	test('revogar consentimento recarrega sem GA4, mantendo AdSense e conteúdo', async ({ page }) => {
		await installGoogleMocks(page);
		await storeConsent(page, 'accepted');
		await page.goto('/blog/imposto-10/');
		await expect(page.locator('script[src*="googletagmanager.com"]')).toHaveCount(1);

		await page.locator('footer [data-cookie-preferences]').click();
		await expect(page.locator('[data-cookie-banner]')).toBeVisible();
		await page.locator('[data-cookie-banner] [data-consent-choice="rejected"]').click();
		await expect(page.locator('[data-cookie-banner]')).toBeHidden();
		await page.waitForLoadState('load');

		const stored = (await readStoredConsent(page)) as { choice: string };
		expect(stored.choice).toBe('rejected');
		await expect(page.locator(ANALYTICS_SCRIPT)).toHaveCount(0);
		await expect(page.locator(ADSENSE_SCRIPT)).toHaveCount(1);
		await expect(page.locator('article h1')).toHaveText('Imposto 10: teste de listagem');
	});

	test('consentimento com versão antiga reabre o banner e não carrega Analytics', async ({ page }) => {
		const mocks = await installGoogleMocks(page);
		await storeConsent(page, 'accepted', { version: 0 });
		await page.goto('/');

		await expect(page.locator('[data-cookie-banner]')).toBeVisible();
		await expect(page.locator(ANALYTICS_SCRIPT)).toHaveCount(0);
		await expect(page.locator(ADSENSE_SCRIPT)).toHaveCount(1);
		expect(analyticsRequests(mocks.requests)).toEqual([]);
	});

	test('sem anúncio em 404, estado vazio de categoria, home vazia e página de apoio', async ({
		page,
	}) => {
		await installGoogleMocks(page);
		await storeConsent(page, 'accepted');

		await page.goto('/blog/nao-existe/');
		await expect(page.locator('[data-ad-slot]:visible')).toHaveCount(0);
		await expect(page.locator('ins.adsbygoogle:visible')).toHaveCount(0);

		await page.goto('/seja-membro/');
		await expect(page.locator('[data-ad-slot], ins.adsbygoogle')).toHaveCount(0);

		await page.goto('/');
		await page.locator('select[data-category-filter]').selectOption('como-funciona');
		await expect(page.locator('[data-empty-state]')).toBeVisible();
		await expect(page.locator('[data-ad-slot]:visible')).toHaveCount(0);

		await page.goto(SERVERS.empty + '/');
		await expect(page.locator('[data-empty-state]')).toBeVisible();
		await expect(page.locator('[data-ad-slot]:visible')).toHaveCount(0);
	});
});
