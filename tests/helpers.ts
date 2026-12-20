import { expect, type Page } from '@playwright/test';

/** Servidores de teste definidos em playwright.config.ts. */
export const SERVERS = {
	full: 'http://localhost:4421',
	empty: 'http://localhost:4422',
	plain: 'http://localhost:4423',
	gtm: 'http://localhost:4424',
} as const;
export type ServerName = keyof typeof SERVERS;

export const CONSENT_KEY = 'novermelho:cookie-consent';

export const TEST_IDS = {
	ga: 'G-TEST123456',
	adsenseClient: 'ca-pub-7389204852523305',
	slotHome: '1111111111',
	slotArticle: '2222222222',
	supportUrl: 'https://apoio.example/novermelho',
} as const;

export const GOOGLE_REQUEST_PATTERN =
	/(googletagmanager\.com|google-analytics\.com|googlesyndication\.com|doubleclick\.net|adtrafficquality\.google|googleadservices\.com)/i;

export interface GoogleMockOptions {
	adStatus?: 'filled' | 'unfilled';
	delayMs?: number;
}

/**
 * Intercepta todas as chamadas ao Google (GA4 e AdSense) com respostas falsas.
 * Nenhuma requisição real sai do navegador; o array `requests` registra tudo
 * que a página tentou pedir aos domínios do Google.
 */
export async function installGoogleMocks(page: Page, options: GoogleMockOptions = {}) {
	const requests: string[] = [];
	const adStatus = options.adStatus ?? 'filled';
	const delay = options.delayMs ?? 10;

	await page.route(GOOGLE_REQUEST_PATTERN, async (route) => {
		const url = route.request().url();
		requests.push(url);

		if (url.includes('googletagmanager.com/gtag/js') || url.includes('googletagmanager.com/gtm.js')) {
			return route.fulfill({
				status: 200,
				contentType: 'application/javascript',
				body: url.includes('gtm.js') ? '/* mock gtm.js */' : '/* mock gtag.js */',
			});
		}

		if (url.includes('googlesyndication.com/pagead/js/adsbygoogle.js')) {
			return route.fulfill({
				status: 200,
				contentType: 'application/javascript',
				body: `
					window.adsbygoogle = window.adsbygoogle || [];
					window.adsbygoogle.push = function () {
						var status = ${JSON.stringify(adStatus)};
						window.setTimeout(function () {
							Array.prototype.forEach.call(document.querySelectorAll('ins.adsbygoogle'), function (ins) {
								ins.setAttribute('data-ad-status', status);
								if (status === 'filled') ins.style.height = '250px';
							});
						}, ${delay});
						return 1;
					};
				`,
			});
		}

		return route.fulfill({ status: 204, contentType: 'application/javascript', body: '' });
	});

	return { requests };
}

/** Grava (ou remove) a escolha de consentimento no localStorage da origem informada. */
export async function storeConsent(
	page: Page,
	choice: 'accepted' | 'rejected' | null,
	options: { version?: number; origin?: string } = {},
) {
	const origin = options.origin ?? SERVERS.full;
	if (!page.url().startsWith(origin)) {
		await page.goto(`${origin}/`);
	}
	await page.evaluate(
		({ key, choice, version }) => {
			if (choice === null) {
				localStorage.removeItem(key);
			} else {
				localStorage.setItem(
					key,
					JSON.stringify({ choice, version, decidedAt: new Date().toISOString() }),
				);
			}
		},
		{ key: CONSENT_KEY, choice, version: options.version ?? 1 },
	);
}

export async function readStoredConsent(page: Page): Promise<unknown> {
	return page.evaluate((key) => {
		const raw = localStorage.getItem(key);
		return raw ? JSON.parse(raw) : null;
	}, CONSENT_KEY);
}

export interface PageIssueCollector {
	consoleErrors: string[];
	pageErrors: string[];
	failedRequests: string[];
}

/** Coleta erros de console, exceções não tratadas e requisições falhas. */
export function watchPageIssues(page: Page): PageIssueCollector {
	const consoleErrors: string[] = [];
	const pageErrors: string[] = [];
	const failedRequests: string[] = [];

	page.on('console', (msg) => {
		if (msg.type() === 'error') consoleErrors.push(msg.text());
	});
	page.on('pageerror', (error) => pageErrors.push(error.message));
	page.on('requestfailed', (request) => {
		const failure = request.failure()?.errorText ?? '';
		if (!/ERR_ABORTED/.test(failure)) {
			failedRequests.push(`${request.url()} (${failure})`);
		}
	});

	return { consoleErrors, pageErrors, failedRequests };
}

export async function expectNoHorizontalOverflow(page: Page) {
	const overflow = await page.evaluate(() => {
		const doc = document.documentElement;
		const body = document.body;
		const widest = Math.max(doc.scrollWidth, body ? body.scrollWidth : 0);
		return widest - doc.clientWidth;
	});
	expect(overflow, 'a página não deve ter rolagem horizontal').toBeLessThanOrEqual(1);
}

export async function expectNoPageIssues(issues: PageIssueCollector) {
	expect(issues.consoleErrors, 'erros no console').toEqual([]);
	expect(issues.pageErrors, 'erros de JavaScript').toEqual([]);
	expect(issues.failedRequests, 'requisições falhas').toEqual([]);
}

/** Dispara a troca de visibilidade da aba (usada pelos testes de tempo de leitura). */
export async function setDocumentVisibility(page: Page, state: 'visible' | 'hidden') {
	await page.evaluate((nextState) => {
		Object.defineProperty(document, 'visibilityState', {
			configurable: true,
			get: () => nextState,
		});
		Object.defineProperty(document, 'hidden', {
			configurable: true,
			get: () => nextState === 'hidden',
		});
		document.dispatchEvent(new Event('visibilitychange'));
	}, state);
}

/** Lê o dataLayer do GA4 como arrays simples (Arguments -> Array). */
export async function readDataLayer(page: Page): Promise<unknown[][]> {
	return page.evaluate(() => {
		const layer = (window as unknown as { dataLayer?: unknown[] }).dataLayer ?? [];
		return layer.map((entry) => {
			try {
				return Array.from(entry as ArrayLike<unknown>);
			} catch {
				return [entry];
			}
		});
	});
}
