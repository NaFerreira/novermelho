import { NEWSLETTER_MESSAGES } from './messages';

export type SubscribeStatus =
	| 'ok'
	| 'invalid'
	| 'consent'
	| 'duplicate'
	| 'timeout'
	| 'upstream'
	| 'unavailable';

export interface SubscribeResult {
	status: SubscribeStatus;
	httpStatus: number;
	code: string;
	message: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PROVIDER_TIMEOUT_MS = 10_000;

const result = {
	ok: { status: 'ok', httpStatus: 200, code: 'RECEIVED', message: NEWSLETTER_MESSAGES.success },
	invalid: {
		status: 'invalid',
		httpStatus: 400,
		code: 'INVALID_EMAIL',
		message: NEWSLETTER_MESSAGES.invalidEmail,
	},
	consent: {
		status: 'consent',
		httpStatus: 400,
		code: 'CONSENT_REQUIRED',
		message: NEWSLETTER_MESSAGES.consentRequired,
	},
	duplicate: {
		status: 'duplicate',
		httpStatus: 409,
		code: 'DUPLICATE',
		message: NEWSLETTER_MESSAGES.duplicate,
	},
	upstream: {
		status: 'upstream',
		httpStatus: 502,
		code: 'UPSTREAM_ERROR',
		message: NEWSLETTER_MESSAGES.unavailable,
	},
	unavailable: {
		status: 'unavailable',
		httpStatus: 503,
		code: 'UNAVAILABLE',
		message: NEWSLETTER_MESSAGES.unavailable,
	},
	timeout: {
		status: 'timeout',
		httpStatus: 504,
		code: 'TIMEOUT',
		message: NEWSLETTER_MESSAGES.unavailable,
	},
} as const satisfies Record<string, SubscribeResult>;

export function normalizeEmail(value: unknown): string {
	return typeof value === 'string' ? value.trim() : '';
}

export function isValidEmail(value: string): boolean {
	return EMAIL_PATTERN.test(value);
}

export function consentIsGiven(value: unknown): boolean {
	return value === true || value === 'true' || value === 'on' || value === '1';
}

/**
 * Camada de integração com a plataforma externa de newsletter.
 *
 * O provedor ainda não foi escolhido (Natan não tem ferramenta de newsletter).
 * Enquanto `NEWSLETTER_API_URL`, `NEWSLETTER_API_KEY` e `NEWSLETTER_LIST_ID`
 * não estiverem definidos no servidor, o endpoint responde 503 (indisponível)
 * sem chamar ninguém. Quando a plataforma for escolhida, adapte o corpo e o
 * mapeamento de respostas abaixo ao contrato dela (double opt-in obrigatório).
 * Nenhum dado pessoal é gravado em log.
 */
export async function subscribeToNewsletter(input: {
	email: unknown;
	consent: unknown;
}): Promise<SubscribeResult> {
	const email = normalizeEmail(input.email);
	if (!email || !isValidEmail(email)) return result.invalid;
	if (!consentIsGiven(input.consent)) return result.consent;

	const apiUrl = (process.env.NEWSLETTER_API_URL ?? '').trim();
	const apiKey = (process.env.NEWSLETTER_API_KEY ?? '').trim();
	const listId = (process.env.NEWSLETTER_LIST_ID ?? '').trim();
	if (!apiUrl || !apiKey || !listId) return result.unavailable;

	const controller = new AbortController();
	const timer = setTimeout(() => controller.abort(), PROVIDER_TIMEOUT_MS);

	try {
		const response = await fetch(apiUrl, {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
				Accept: 'application/json',
				Authorization: `Bearer ${apiKey}`,
			},
			body: JSON.stringify({
				email,
				consent: true,
				listId,
				doubleOptIn: true,
				source: 'novermelho',
			}),
			signal: controller.signal,
		});

		if (response.status === 409) return result.duplicate;
		if (response.ok) return result.ok;
		return result.upstream;
	} catch (error) {
		if (error instanceof DOMException && error.name === 'AbortError') return result.timeout;
		return result.unavailable;
	} finally {
		clearTimeout(timer);
	}
}
