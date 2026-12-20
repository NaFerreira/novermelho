import { siteConfig } from '../config/site';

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
 * O script do AdSense é carregado diretamente no <head> (BaseHead.astro), sem
 * depender de consentimento. Este módulo exibe os blocos manuais configurados
 * quando o script estiver disponível, faz o `push` de cada um e recolhe o bloco
 * se o anúncio vier vazio (`data-ad-status="unfilled"`) ou o script falhar.
 */
export function initAds(): void {
	const slots = Array.from(document.querySelectorAll<HTMLElement>('[data-ad-slot]'));
	if (slots.length === 0) return;
	if (!siteConfig.adsense.client) return;

	const revealAndPush = () => {
		for (const slot of slots) {
			slot.removeAttribute('hidden');
			pushSlot(slot);
		}
	};

	if (window.adsbygoogle) {
		revealAndPush();
		return;
	}

	const loader = document.querySelector<HTMLScriptElement>(
		'script[src*="pagead2.googlesyndication.com/pagead/js/adsbygoogle.js"]',
	);
	if (!loader) {
		slots.forEach(collapse);
		return;
	}

	loader.addEventListener('load', revealAndPush, { once: true });
	loader.addEventListener('error', () => slots.forEach(collapse), { once: true });

	// Se o script não carregar (bloqueador, rede lenta), recolhe para não deixar buraco no layout.
	window.setTimeout(() => {
		if (!window.adsbygoogle) slots.forEach(collapse);
	}, 3000);
}
