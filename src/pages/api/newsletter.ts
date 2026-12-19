import type { APIRoute } from 'astro';
import { subscribeToNewsletter } from '../../lib/newsletter';
import { NEWSLETTER_MESSAGES } from '../../lib/messages';

export const prerender = false;

const JSON_HEADERS = {
	'Content-Type': 'application/json; charset=utf-8',
	'Cache-Control': 'no-store',
};

function json(status: number, body: Record<string, unknown>, extraHeaders: Record<string, string> = {}) {
	return new Response(JSON.stringify(body), {
		status,
		headers: { ...JSON_HEADERS, ...extraHeaders },
	});
}

function invalidPayload() {
	return json(400, {
		ok: false,
		code: 'INVALID_EMAIL',
		message: NEWSLETTER_MESSAGES.invalidEmail,
	});
}

function escapeHtml(value: string): string {
	return value
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;');
}

export const POST: APIRoute = async ({ request }) => {
	const contentType = request.headers.get('content-type') ?? '';
	let email: unknown = '';
	let consent: unknown = false;
	let fromNativeForm = false;

	try {
		if (contentType.includes('application/json')) {
			const body = (await request.json()) as { email?: unknown; consent?: unknown } | null;
			email = body?.email;
			consent = body?.consent;
		} else if (
			contentType.includes('application/x-www-form-urlencoded') ||
			contentType.includes('multipart/form-data')
		) {
			const form = await request.formData();
			email = form.get('email');
			consent = form.get('consent');
			fromNativeForm = contentType.includes('application/x-www-form-urlencoded');
		} else {
			return invalidPayload();
		}
	} catch {
		return invalidPayload();
	}

	const result = await subscribeToNewsletter({ email, consent });

	// Fallback nativo sem JavaScript: responde uma página HTML simples com a mensagem.
	const accept = request.headers.get('accept') ?? '';
	if (fromNativeForm && accept.includes('text/html')) {
		const html =
			`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">` +
			`<meta name="viewport" content="width=device-width,initial-scale=1">` +
			`<title>Newsletter | novermelho</title>` +
			`<style>body{margin:0;padding:48px 24px;background:#e2e2e2;color:#7d0c14;font-family:system-ui,sans-serif;line-height:1.6}` +
			`main{max-width:640px;margin:0 auto}p{font-size:18px}a{color:#7d0c14;min-height:44px;display:inline-flex;align-items:center}</style>` +
			`</head><body><main>` +
			`<p>${escapeHtml(result.message)}</p><p><a href="/">Voltar para a home</a></p>` +
			`</main></body></html>`;
		return new Response(html, {
			status: result.httpStatus,
			headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' },
		});
	}

	return json(result.httpStatus, {
		ok: result.status === 'ok',
		code: result.code,
		message: result.message,
	});
};

export const ALL: APIRoute = () =>
	json(
		405,
		{ ok: false, code: 'METHOD_NOT_ALLOWED', message: 'Método não permitido.' },
		{ Allow: 'POST' },
	);
