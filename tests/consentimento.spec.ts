import { test, expect } from '@playwright/test';
import {
	SERVERS,
	installGoogleMocks,
	readStoredConsent,
	storeConsent,
} from './helpers';

const GOOGLE_SCRIPT = 'script[src*="googletagmanager.com"], script[src*="googlesyndication.com"]';

test.describe('Consentimento de cookies (LGPD)', () => {
	test('banner sem pré-seleção, botões de igual destaque e nada do Google antes do aceite', async ({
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

		expect(mocks.requests).toEqual([]);
		await expect(page.locator(GOOGLE_SCRIPT)).toHaveCount(0);
		await expect(page.locator('ins.adsbygoogle:visible')).toHaveCount(0);
		await expect(page.locator('[data-ad-slot]:visible')).toHaveCount(0);
	});

	test('recusar grava escolha versionada, recarrega sem scripts e preferências reabrem o banner', async ({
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
		expect(mocks.requests).toEqual([]);
		await expect(page.locator(GOOGLE_SCRIPT)).toHaveCount(0);

		await page.locator('footer [data-cookie-preferences]').click();
		await expect(page.locator('[data-cookie-banner]')).toBeVisible();
		await expect(
			page.locator('[data-cookie-banner] input[type="checkbox"], [data-cookie-banner] input[type="radio"]'),
		).toHaveCount(0);
		await expect(page.locator('[data-cookie-banner] [data-consent-choice="accepted"]')).toBeVisible();
		await expect(page.locator('[data-cookie-banner] [data-consent-choice="rejected"]')).toBeVisible();
	});

	test('aceitar grava a escolha e só então carrega GA4 e AdSense', async ({ page }) => {
		const mocks = await installGoogleMocks(page);
		await page.goto('/');

		await page.getByRole('button', { name: 'Aceitar' }).click();
		await expect(page.locator('[data-cookie-banner]')).toBeHidden();
		await page.waitForLoadState('load');

		const stored = (await readStoredConsent(page)) as { choice: string; version: number };
		expect(stored.choice).toBe('accepted');
		expect(stored.version).toBe(1);

		await expect(
			page.locator('script[src*="googletagmanager.com/gtag/js"][src*="G-TEST123456"]'),
		).toHaveCount(1);
		await expect(
			page.locator(
				'script[src*="googlesyndication.com/pagead/js/adsbygoogle.js"][src*="ca-pub-1234567890123456"]',
			),
		).toHaveCount(1);
		expect(mocks.requests.some((url) => url.includes('googletagmanager.com/gtag/js'))).toBe(true);
		expect(mocks.requests.some((url) => url.includes('adsbygoogle.js'))).toBe(true);
		await expect(page.locator('[data-ad-slot][data-ad-position="home"]')).toBeVisible();
	});

	test('revogar consentimento recarrega sem GA4 e sem AdSense, mantendo o conteúdo', async ({
		page,
	}) => {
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
		await expect(page.locator(GOOGLE_SCRIPT)).toHaveCount(0);
		await expect(page.locator('[data-ad-slot]:visible')).toHaveCount(0);
		await expect(page.locator('article h1')).toHaveText('Imposto 10: teste de listagem');
	});

	test('consentimento com versão antiga reabre o banner e não carrega scripts', async ({ page }) => {
		const mocks = await installGoogleMocks(page);
		await storeConsent(page, 'accepted', { version: 0 });
		await page.goto('/');

		await expect(page.locator('[data-cookie-banner]')).toBeVisible();
		await expect(page.locator(GOOGLE_SCRIPT)).toHaveCount(0);
		expect(mocks.requests).toEqual([]);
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
