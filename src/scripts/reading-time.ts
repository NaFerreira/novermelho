import { trackEvent } from './analytics';

/**
 * Mede o tempo de leitura em segundos considerando apenas os períodos em que a
 * aba está visível. Envia `tempo_leitura_artigo` ao ocultar/sair e zera o
 * contador a cada envio para não duplicar o mesmo período.
 */
export function initReadingTime(): void {
	const article = document.querySelector<HTMLElement>('[data-article]');
	const title = article?.getAttribute('data-article-title') ?? document.title;
	const url = window.location.pathname;

	let elapsedMs = 0;
	let visibleSince: number | null = document.visibilityState === 'visible' ? Date.now() : null;

	function pause(): void {
		if (visibleSince === null) return;
		elapsedMs += Date.now() - visibleSince;
		visibleSince = null;
	}

	function flush(): void {
		pause();
		const seconds = Math.round(elapsedMs / 1000);
		if (seconds <= 0) return;
		elapsedMs = 0;
		trackEvent('tempo_leitura_artigo', {
			url_artigo: url,
			titulo_artigo: title,
			tempo_segundos: seconds,
		});
	}

	document.addEventListener('visibilitychange', () => {
		if (document.visibilityState === 'hidden') {
			flush();
		} else if (visibleSince === null) {
			visibleSince = Date.now();
		}
	});

	window.addEventListener('pagehide', flush);
}
