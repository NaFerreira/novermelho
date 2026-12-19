import { siteConfig } from '../config/site';
import { readConsent } from './consent';

type GtagArgs = [command: string, ...rest: unknown[]];

declare global {
	interface Window {
		dataLayer?: unknown[];
		gtag?: (...args: GtagArgs) => void;
		[key: string]: unknown;
	}
}

let initialized = false;

function ensureGtag(): void {
	window.dataLayer = window.dataLayer || [];
	window.gtag = function gtag() {
		window.dataLayer!.push(arguments);
	};
}

function loadScript(src: string): void {
	const script = document.createElement('script');
	script.async = true;
	script.src = src;
	script.addEventListener('error', () => {
		/* script bloqueado ou indisponível: segue sem erro visível */
	});
	document.head.appendChild(script);
}

/** Envia um evento ao dataLayer se — e somente se — houver GA4/GTM configurado e consentimento aceito. */
export function trackEvent(name: string, params: Record<string, unknown> = {}): void {
	if ((!siteConfig.gaId && !siteConfig.gtmId) || readConsent()?.choice !== 'accepted') return;
	try {
		ensureGtag();
		window.gtag!('event', name, params);
	} catch {
		/* falha silenciosa: medição nunca quebra a leitura */
	}
}

export function initAnalytics(): void {
	const { gaId, gtmId } = siteConfig;
	if (!gaId && !gtmId) return;

	const consent = readConsent();
	if (consent?.choice !== 'accepted') {
		if (gaId) window[`ga-disable-${gaId}`] = true;
		return;
	}
	if (initialized) return;
	initialized = true;

	try {
		ensureGtag();
		window.gtag!('js', new Date());
		if (gaId) window.gtag!('config', gaId, { send_page_view: false });
		window.gtag!('event', 'page_view', {
			page_location: window.location.href,
			page_title: document.title,
			page_referrer: document.referrer || undefined,
		});

		if (gtmId) {
			loadScript(`https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(gtmId)}`);
		}
		if (gaId) {
			loadScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`);
		}
	} catch {
		/* falha silenciosa */
	}
}
