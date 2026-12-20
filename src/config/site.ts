/**
 * Configuração do site validada uma única vez.
 * Toda integração externa fica DESATIVADA por padrão: um valor vazio ou fora do
 * formato esperado vira `null`/`false` e o respectivo script não é carregado.
 * Exceção: o cliente do Google AdSense tem um valor padrão (SITE_ADSENSE_CLIENT)
 * e o script é carregado em todas as páginas indexáveis.
 */
import { SITE_ADSENSE_CLIENT } from '../consts';

export type AdPosition = 'home' | 'article';

export interface AdsenseConfig {
	client: string | null;
	slotHome: string | null;
	slotArticle: string | null;
}

export interface PolicyConfig {
	controllerName: string;
	controllerContact: string;
	dpoName: string;
	dpoContact: string;
	updatedAt: string;
	retention: string;
}

export interface SiteConfig {
	gaId: string | null;
	gtmId: string | null;
	adsense: AdsenseConfig;
	supportUrl: string | null;
	newsletterEnabled: boolean;
	policy: PolicyConfig;
}

const GA_ID_PATTERN = /^G-[A-Z0-9]{4,}$/i;
const GTM_ID_PATTERN = /^GTM-[A-Z0-9]{4,}$/i;
const ADSENSE_CLIENT_PATTERN = /^ca-pub-\d{10,20}$/;
const ADSENSE_SLOT_PATTERN = /^\d{4,20}$/;

function text(value: unknown): string {
	return typeof value === 'string' ? value.trim() : '';
}

export function isValidGaId(value: unknown): value is string {
	return typeof value === 'string' && GA_ID_PATTERN.test(value.trim());
}

export function isValidGtmId(value: unknown): value is string {
	return typeof value === 'string' && GTM_ID_PATTERN.test(value.trim());
}

export function isValidAdsenseClient(value: unknown): value is string {
	return typeof value === 'string' && ADSENSE_CLIENT_PATTERN.test(value.trim());
}

export function isValidAdsenseSlot(value: unknown): value is string {
	return typeof value === 'string' && ADSENSE_SLOT_PATTERN.test(value.trim());
}

export function sanitizeSupportUrl(value: unknown): string | null {
	const cleaned = text(value);
	if (!cleaned) return null;
	try {
		const url = new URL(cleaned);
		return url.protocol === 'https:' ? url.toString() : null;
	} catch {
		return null;
	}
}

const gaIdRaw = text(import.meta.env.PUBLIC_GA_ID);
const gaId = isValidGaId(gaIdRaw) ? gaIdRaw : null;
const gtmIdRaw = text(import.meta.env.PUBLIC_GTM_ID);
const gtmId = isValidGtmId(gtmIdRaw) ? gtmIdRaw : null;

const adsenseClientRaw = text(import.meta.env.PUBLIC_ADSENSE_CLIENT);
const adsenseClient = adsenseClientRaw
	? isValidAdsenseClient(adsenseClientRaw)
		? adsenseClientRaw
		: null
	: SITE_ADSENSE_CLIENT;
const slotHomeRaw = text(import.meta.env.PUBLIC_ADSENSE_SLOT_HOME);
const slotHome = isValidAdsenseSlot(slotHomeRaw) ? slotHomeRaw : null;
const slotArticleRaw = text(import.meta.env.PUBLIC_ADSENSE_SLOT_ARTICLE);
const slotArticle = isValidAdsenseSlot(slotArticleRaw) ? slotArticleRaw : null;

const adsense: AdsenseConfig = {
	client: adsenseClient,
	slotHome,
	slotArticle,
};

export const siteConfig: SiteConfig = {
	gaId,
	gtmId,
	adsense,
	supportUrl: sanitizeSupportUrl(import.meta.env.PUBLIC_SUPPORT_URL),
	newsletterEnabled: text(import.meta.env.PUBLIC_NEWSLETTER_ENABLED).toLowerCase() === 'true',
	policy: {
		controllerName: text(import.meta.env.PUBLIC_CONTROLLER_NAME),
		controllerContact: text(import.meta.env.PUBLIC_CONTROLLER_CONTACT),
		dpoName: text(import.meta.env.PUBLIC_DPO_NAME),
		dpoContact: text(import.meta.env.PUBLIC_DPO_CONTACT),
		updatedAt: text(import.meta.env.PUBLIC_POLICY_UPDATED_AT),
		retention: text(import.meta.env.PUBLIC_POLICY_RETENTION),
	},
};

/** Slot do AdSense para a posição pedida, ou `null` se a integração estiver desligada. */
export function adSlotFor(position: AdPosition): string | null {
	if (!adsense.client) return null;
	return position === 'home' ? adsense.slotHome : adsense.slotArticle;
}
