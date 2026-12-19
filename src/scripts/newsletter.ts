import { NEWSLETTER_MESSAGES } from '../lib/messages';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const REQUEST_TIMEOUT_MS = 10_000;

interface NewsletterResponse {
	ok?: boolean;
	code?: string;
	message?: string;
}

export function initNewsletter(): void {
	document.querySelectorAll<HTMLFormElement>('form[data-newsletter-form]').forEach((form) => {
		// Com JavaScript, a validação e as mensagens são nossas; sem JS o formulário envia nativamente.
		form.noValidate = true;

		const emailInput = form.querySelector<HTMLInputElement>('input[type="email"]');
		const consentInput = form.querySelector<HTMLInputElement>('input[type="checkbox"]');
		const submitButton = form.querySelector<HTMLButtonElement>('button[type="submit"]');
		const statusArea = form.querySelector<HTMLElement>('[data-newsletter-status]');
		if (!emailInput || !consentInput || !submitButton || !statusArea) return;

		const idleSubmitMarkup = submitButton.innerHTML;

		function setStatus(message: string, state: 'idle' | 'error' | 'success' = 'idle') {
			statusArea!.textContent = message;
			statusArea!.dataset.state = state;
		}

		function setBusy(busy: boolean) {
			submitButton!.disabled = busy;
			if (busy) {
				submitButton!.textContent = NEWSLETTER_MESSAGES.sending;
			} else {
				submitButton!.innerHTML = idleSubmitMarkup;
			}
		}

		emailInput.addEventListener('input', () => {
			if (emailInput.getAttribute('aria-invalid') === 'true') {
				emailInput.removeAttribute('aria-invalid');
			}
		});

		form.addEventListener('submit', async (event) => {
			event.preventDefault();

			const email = emailInput.value.trim();
			if (!EMAIL_PATTERN.test(email)) {
				emailInput.setAttribute('aria-invalid', 'true');
				setStatus(NEWSLETTER_MESSAGES.invalidEmail, 'error');
				emailInput.focus();
				return;
			}
			if (!consentInput.checked) {
				setStatus(NEWSLETTER_MESSAGES.consentRequired, 'error');
				consentInput.focus();
				return;
			}

			emailInput.removeAttribute('aria-invalid');
			setBusy(true);
			setStatus(NEWSLETTER_MESSAGES.sending, 'idle');

			const controller = new AbortController();
			const timer = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

			try {
				const response = await fetch(form.action || '/api/newsletter', {
					method: 'POST',
					headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
					body: JSON.stringify({ email, consent: true }),
					signal: controller.signal,
				});

				let payload: NewsletterResponse | null = null;
				try {
					payload = (await response.json()) as NewsletterResponse;
				} catch {
					payload = null;
				}

				if (response.ok) {
					setStatus(NEWSLETTER_MESSAGES.success, 'success');
					emailInput.value = '';
					consentInput.checked = false;
				} else if (response.status === 409) {
					setStatus(NEWSLETTER_MESSAGES.duplicate, 'error');
				} else if (response.status === 400) {
					const consentError = payload?.code === 'CONSENT_REQUIRED';
					if (consentError) {
						setStatus(NEWSLETTER_MESSAGES.consentRequired, 'error');
					} else {
						emailInput.setAttribute('aria-invalid', 'true');
						setStatus(NEWSLETTER_MESSAGES.invalidEmail, 'error');
					}
				} else {
					setStatus(NEWSLETTER_MESSAGES.unavailable, 'error');
				}
			} catch {
				setStatus(NEWSLETTER_MESSAGES.unavailable, 'error');
			} finally {
				window.clearTimeout(timer);
				setBusy(false);
			}
		});
	});
}
