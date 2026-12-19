import { siteConfig } from '../config/site';

export type ConsentChoice = 'accepted' | 'rejected';

export interface ConsentRecord {
	choice: ConsentChoice;
	version: number;
	decidedAt: string;
}

export const CONSENT_KEY = 'novermelho:cookie-consent';
export const CONSENT_VERSION = 1;

/** Lê a escolha válida e na versão atual; qualquer outra coisa conta como "sem escolha". */
export function readConsent(): ConsentRecord | null {
	try {
		const raw = window.localStorage.getItem(CONSENT_KEY);
		if (!raw) return null;
		const parsed = JSON.parse(raw) as Partial<ConsentRecord>;
		if (
			(parsed.choice === 'accepted' || parsed.choice === 'rejected') &&
			parsed.version === CONSENT_VERSION
		) {
			return {
				choice: parsed.choice,
				version: parsed.version,
				decidedAt: typeof parsed.decidedAt === 'string' ? parsed.decidedAt : '',
			};
		}
	} catch {
		/* localStorage indisponível ou JSON inválido: trata como sem escolha */
	}
	return null;
}

function saveConsent(choice: ConsentChoice): void {
	const record: ConsentRecord = {
		choice,
		version: CONSENT_VERSION,
		decidedAt: new Date().toISOString(),
	};
	try {
		window.localStorage.setItem(CONSENT_KEY, JSON.stringify(record));
	} catch {
		/* sem localStorage, a escolha vale só para esta página */
	}
}

function setBannerVisible(visible: boolean): void {
	const banner = document.querySelector<HTMLElement>('[data-cookie-banner]');
	if (!banner) return;
	banner.hidden = !visible;
	document.body.classList.toggle('has-cookie-banner', visible);
}

function disableAnalytics(): void {
	if (!siteConfig.gaId) return;
	(window as unknown as Record<string, unknown>)[`ga-disable-${siteConfig.gaId}`] = true;
}

export function initConsentUi(): void {
	const banner = document.querySelector<HTMLElement>('[data-cookie-banner]');
	if (!banner) return;

	const current = readConsent();
	setBannerVisible(current === null);
	if (current?.choice !== 'accepted') disableAnalytics();

	banner.querySelectorAll<HTMLButtonElement>('[data-consent-choice]').forEach((button) => {
		button.addEventListener('click', () => {
			const choice = button.dataset.consentChoice;
			if (choice !== 'accepted' && choice !== 'rejected') return;
			if (choice === 'rejected') disableAnalytics();
			saveConsent(choice);
			// Recarregar garante que, ao recusar ou trocar a escolha, nenhum script do Google permaneça ativo.
			window.location.reload();
		});
	});

	document.querySelectorAll<HTMLElement>('[data-cookie-preferences]').forEach((trigger) => {
		trigger.addEventListener('click', (event) => {
			event.preventDefault();
			setBannerVisible(true);
			banner.querySelector<HTMLButtonElement>('[data-consent-choice]')?.focus();
		});
	});
}
