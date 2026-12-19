import { siteConfig } from '../config/site';
import { readConsent } from './consent';

interface AdsByGoogle extends Array<unknown> {
	push?: (...args: unknown[]) => unknown;
}

declare global {
	interface Window {
		adsbygoogle?: AdsByGoogle;
	}
}

function collapse(slot: HTMLElement): void {
	slot.setAttribute('data-ad-collapsed', 'true');
}

function pushSlot(slot: HTMLElement): void {
	const ins = slot.querySelector<HTMLElement>('ins.adsbygoogle');
	if (!ins) {
		collapse(slot);
		return;
	}

	const update = () => {
		const status = ins.getAttribute('data-ad-status');
		if (status === 'unfilled') collapse(slot);
		if (status === 'filled') slot.removeAttribute('data-ad-collapsed');
	};

	try {
		const observer = new MutationObserver(update);
		observer.observe(ins, { attributes: true, attributeFilter: ['data-ad-status'] });
	} catch {
		/* MutationObserver indisponível */
	}

	try {
		((window.adsbygoogle = window.adsbygoogle || []) as AdsByGoogle).push?.({});
	} catch {
		collapse(slot);
	}
	update();
}

/**
 * O script do AdSense só é inserido com consentimento aceito e configuração
 * completa. Os blocos ficam ocultos até o consentimento e são recolhidos se o
 * script falhar ou o anúncio vier vazio (`data-ad-status="unfilled"`).
 */
export function initAds(): void {
	const slots = Array.from(document.querySelectorAll<HTMLElement>('[data-ad-slot]'));
	if (slots.length === 0) return;
	if (!siteConfig.adsense.client || !siteConfig.adsense.enabled) return;
	if (readConsent()?.choice !== 'accepted') return;

	for (const slot of slots) slot.removeAttribute('hidden');

	const loader = document.createElement('script');
	loader.async = true;
	loader.crossOrigin = 'anonymous';
	loader.dataset.adsenseLoader = 'true';
	loader.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(
		siteConfig.adsense.client,
	)}`;

	loader.addEventListener('error', () => slots.forEach(collapse), { once: true });
	loader.addEventListener('load', () => slots.forEach(pushSlot), { once: true });
	document.head.appendChild(loader);

	// Se o script não carregar (bloqueador, rede lenta), recolhe para não deixar buraco no layout.
	window.setTimeout(() => {
		if (!window.adsbygoogle) slots.forEach(collapse);
	}, 3000);
}
