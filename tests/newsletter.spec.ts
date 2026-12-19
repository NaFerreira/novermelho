import { test, expect, type Page } from '@playwright/test';
import { SERVERS, installGoogleMocks } from './helpers';

const SUCCESS = 'Inscrição recebida! Verifique seu e-mail para confirmar.';
const INVALID = 'Informe um e-mail válido.';
const CONSENT = 'É necessário aceitar a Política de Privacidade para receber a newsletter.';
const DUPLICATE = 'Este e-mail já está cadastrado na newsletter.';
const UNAVAILABLE = 'Não foi possível concluir agora. Tente novamente.';

function newsletterForm(page: Page) {
	const block = page.locator('[data-newsletter]').first();
	return {
		block,
		email: block.locator('input[type="email"]'),
		consent: block.locator('input[type="checkbox"]'),
		submit: block.locator('button[type="submit"]'),
		status: block.locator('[data-newsletter-status]'),
	};
}

test.describe('Newsletter', () => {
	test('formulário na home e no artigo com e-mail, checkbox obrigatório desmarcado e link da política', async ({
		page,
	}) => {
		await installGoogleMocks(page);
		await page.goto('/');

		const { block, email, consent, submit } = newsletterForm(page);
		await expect(block).toBeVisible();
		await expect(email).toHaveAttribute('type', 'email');
		await expect(email).toHaveAttribute('autocomplete', 'email');
		await expect(email).toHaveAttribute('inputmode', 'email');
		await expect(email).toHaveAttribute('required', '');

		const emailId = await email.getAttribute('id');
		expect(emailId).toBeTruthy();
		await expect(block.locator(`label[for="${emailId}"]`)).toHaveText(/E-mail/i);

		await expect(consent).toHaveAttribute('required', '');
		await expect(consent).not.toBeChecked();
		await expect(block.locator('a[href="/politica-de-privacidade/"]').first()).toBeVisible();
		await expect(submit).toBeVisible();
		await expect(submit).toContainText('Assinar a newsletter');

		await page.goto('/blog/imposto-10/');
		await expect(newsletterForm(page).block).toBeVisible();
	});

	test('com newsletter desligada por configuração o formulário não é renderizado', async ({
		page,
	}) => {
		await installGoogleMocks(page);
		await page.goto(SERVERS.plain + '/');
		await expect(page.locator('[data-newsletter]')).toHaveCount(0);
		await page.goto(SERVERS.plain + '/blog/imposto-10/');
		await expect(page.locator('[data-newsletter]')).toHaveCount(0);
	});

	test('validação local: e-mail inválido e consentimento ausente não enviam requisição', async ({
		page,
	}) => {
		await installGoogleMocks(page);
		let calls = 0;
		await page.route('**/api/newsletter', async (route) => {
			calls += 1;
			await route.fulfill({
				status: 200,
				contentType: 'application/json',
				body: JSON.stringify({ ok: true, code: 'RECEIVED', message: SUCCESS }),
			});
		});
		await page.goto('/');
		const { email, consent, submit, status } = newsletterForm(page);

		await consent.check();
		await submit.click();
		await expect(status).toHaveText(INVALID);
		await expect(email).toHaveAttribute('aria-invalid', 'true');
		await expect(email).toBeFocused();
		expect(calls).toBe(0);

		await email.fill('leitor@example.com');
		await consent.uncheck();
		await submit.click();
		await expect(status).toHaveText(CONSENT);
		expect(calls).toBe(0);
	});

	test('envio válido: trim, estado Enviando..., sucesso, limpa campos e reabilita o botão', async ({
		page,
	}) => {
		await installGoogleMocks(page);
		let received: unknown = null;
		await page.route('**/api/newsletter', async (route) => {
			received = route.request().postDataJSON();
			await new Promise((resolve) => setTimeout(resolve, 400));
			await route.fulfill({
				status: 200,
				contentType: 'application/json',
				body: JSON.stringify({ ok: true, code: 'RECEIVED', message: SUCCESS }),
			});
		});
		await page.goto('/');
		const { email, consent, submit, status } = newsletterForm(page);

		await email.fill('  leitor@example.com  ');
		await consent.check();
		await submit.click();

		await expect(submit).toBeDisabled();
		await expect(submit).toContainText('Enviando...');
		await expect(status).toHaveText(SUCCESS, { timeout: 5000 });

		expect(received).toEqual({ email: 'leitor@example.com', consent: true });
		await expect(email).toHaveValue('');
		await expect(consent).not.toBeChecked();
		await expect(submit).toBeEnabled();
		await expect(submit).toContainText('Assinar a newsletter');
	});

	test('respostas de erro do endpoint exibem as mensagens exatas e preservam o e-mail', async ({
		page,
	}) => {
		await installGoogleMocks(page);
		type Mode = '409' | '400' | '502' | '503' | '504' | 'network' | 'badbody';
		let mode: Mode = '409';

		await page.route('**/api/newsletter', async (route) => {
			if (mode === 'network') {
				await route.abort('failed');
				return;
			}
			if (mode === 'badbody') {
				await route.fulfill({ status: 502, contentType: 'text/plain', body: 'not-json' });
				return;
			}
			const bodies: Record<string, { ok: false; code: string; message: string }> = {
				'400': { ok: false, code: 'INVALID_EMAIL', message: INVALID },
				'409': { ok: false, code: 'DUPLICATE', message: DUPLICATE },
				'502': { ok: false, code: 'UPSTREAM_ERROR', message: UNAVAILABLE },
				'503': { ok: false, code: 'UNAVAILABLE', message: UNAVAILABLE },
				'504': { ok: false, code: 'TIMEOUT', message: UNAVAILABLE },
			};
			await route.fulfill({
				status: Number(mode),
				contentType: 'application/json',
				body: JSON.stringify(bodies[mode]),
			});
		});

		await page.goto('/');
		const { email, consent, submit, status } = newsletterForm(page);
		const send = async () => {
			await email.fill('leitor@example.com');
			if (!(await consent.isChecked())) await consent.check();
			await submit.click();
		};

		mode = '409';
		await send();
		await expect(status).toHaveText(DUPLICATE);
		await expect(email).toHaveValue('leitor@example.com');
		await expect(submit).toBeEnabled();

		mode = '400';
		await send();
		await expect(status).toHaveText(INVALID);
		await expect(email).toHaveValue('leitor@example.com');
		await expect(email).toHaveAttribute('aria-invalid', 'true');

		for (const nextMode of ['502', '503', '504', 'network', 'badbody'] as Mode[]) {
			mode = nextMode;
			await send();
			await expect(status, `modo ${nextMode}`).toHaveText(UNAVAILABLE);
			await expect(email, `modo ${nextMode}`).toHaveValue('leitor@example.com');
			await expect(submit, `modo ${nextMode}`).toBeEnabled();
			await expect(submit, `modo ${nextMode}`).toContainText('Assinar a newsletter');
		}
	});

	test('newsletter também funciona na página do artigo', async ({ page }) => {
		await installGoogleMocks(page);
		await page.route('**/api/newsletter', async (route) => {
			await route.fulfill({
				status: 200,
				contentType: 'application/json',
				body: JSON.stringify({ ok: true, code: 'RECEIVED', message: SUCCESS }),
			});
		});
		await page.goto('/blog/imposto-10/');
		const { email, consent, submit, status } = newsletterForm(page);
		await email.fill('artigo@example.com');
		await consent.check();
		await submit.click();
		await expect(status).toHaveText(SUCCESS);
	});
});
