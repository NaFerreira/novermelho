interface ClientPost {
	slug: string;
	title: string;
	description: string;
	pubDate: string;
	categorySlug: string | null;
	categoryName: string;
	heroImage: { src: string; alt: string; width: number; height: number } | null;
}

interface ListingData {
	posts: ClientPost[];
	categories: { id: string; nome: string }[];
}

interface ListingState {
	category: string;
	page: number;
}

const PER_PAGE = 9;
const EMPTY_HOME = 'Nenhum artigo publicado ainda.';
const EMPTY_CATEGORY = 'Nenhum artigo nesta categoria.';

function escapeHtml(value: string): string {
	return value
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(/'/g, '&#39;');
}

function cardHtml(post: ClientPost): string {
	const media = post.heroImage
		? `<img src="${escapeHtml(post.heroImage.src)}" alt="${escapeHtml(post.heroImage.alt)}" width="${post.heroImage.width}" height="${post.heroImage.height}" loading="lazy">`
		: `<span class="post-card__placeholder">${escapeHtml(post.categoryName)}</span>`;
	return (
		`<article class="post-card"><a class="post-card__link" href="/blog/${encodeURIComponent(post.slug)}/">` +
		`<div class="post-card__media">${media}</div>` +
		`<p class="post-card__category">${escapeHtml(post.categoryName)}</p>` +
		`<h2 class="post-card__title">${escapeHtml(post.title)}</h2>` +
		`<p class="post-card__excerpt">${escapeHtml(post.description)}</p>` +
		`</a></article>`
	);
}

function listingHref(state: ListingState, page: number): string {
	if (state.category) {
		const params = new URLSearchParams();
		params.set('categoria', state.category);
		if (page > 1) params.set('pagina', String(page));
		return `/?${params.toString()}`;
	}
	return page === 1 ? '/' : `/pagina/${page}/`;
}

function paginationHtml(state: ListingState, totalPages: number): string {
	if (totalPages <= 1) return '';
	const items: string[] = [];
	items.push(
		state.page > 1
			? `<li><a href="${listingHref(state, state.page - 1)}" data-page-prev rel="prev">Anterior</a></li>`
			: '<li><span aria-disabled="true" data-page-prev>Anterior</span></li>',
	);
	for (let page = 1; page <= totalPages; page++) {
		items.push(
			page === state.page
				? `<li><span aria-current="page" data-page-number="${page}">${page}</span></li>`
				: `<li><a href="${listingHref(state, page)}" data-page-number="${page}">${page}</a></li>`,
		);
	}
	items.push(
		state.page < totalPages
			? `<li><a href="${listingHref(state, state.page + 1)}" data-page-next rel="next">Próxima</a></li>`
			: '<li><span aria-disabled="true" data-page-next>Próxima</span></li>',
	);
	return `<nav class="pagination" aria-label="Paginação" data-pagination><ul>${items.join('')}</ul></nav>`;
}

export function initCategoryFilter(): void {
	const root = document.querySelector<HTMLElement>('[data-listing-root]');
	const dataElement = document.getElementById('posts-data');
	if (!root || !dataElement) return;

	let data: ListingData;
	try {
		data = JSON.parse(dataElement.textContent ?? '{}') as ListingData;
	} catch {
		return;
	}
	if (!Array.isArray(data.posts) || !Array.isArray(data.categories)) return;

	const grid = root.querySelector<HTMLElement>('[data-posts-grid]');
	const empty = root.querySelector<HTMLElement>('[data-empty-state]');
	const paginationSlot = root.querySelector<HTMLElement>('[data-pagination-slot]');
	const select = document.querySelector<HTMLSelectElement>('select[data-category-filter]');
	const adSlot = document.querySelector<HTMLElement>('[data-ad-slot][data-ad-position="home"]');
	if (!grid || !empty || !paginationSlot || !select) return;

	const pathMatch = window.location.pathname.match(/^\/pagina\/(\d+)\/?$/);
	const pathPage = pathMatch ? Number(pathMatch[1]) : 1;
	const isValidCategory = (value: string) => data.categories.some((category) => category.id === value);

	function readState(): ListingState {
		const params = new URLSearchParams(window.location.search);
		const rawCategory = params.get('categoria') ?? '';
		const category = isValidCategory(rawCategory) ? rawCategory : '';
		let page = 1;
		if (params.has('pagina')) {
			const parsed = Number(params.get('pagina'));
			page = Number.isInteger(parsed) && parsed >= 1 ? parsed : 1;
		} else if (!category) {
			page = pathPage;
		}
		return { category, page };
	}

	function render(state: ListingState): void {
		const filtered = state.category
			? data.posts.filter((post) => post.categorySlug === state.category)
			: data.posts;
		const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
		const page = Math.min(Math.max(1, state.page), totalPages);
		const current: ListingState = { category: state.category, page };
		const visible = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

		grid.innerHTML = visible.map(cardHtml).join('');

		if (filtered.length === 0) {
			empty.hidden = false;
			empty.textContent = current.category ? EMPTY_CATEGORY : EMPTY_HOME;
		} else {
			empty.hidden = true;
			empty.textContent = '';
		}

		paginationSlot.innerHTML = paginationHtml(current, filtered.length === 0 ? 1 : totalPages);
		select.value = current.category;

		if (adSlot) {
			if (filtered.length === 0) adSlot.setAttribute('data-ad-empty', 'true');
			else adSlot.removeAttribute('data-ad-empty');
		}
	}

	select.addEventListener('change', () => {
		const category = isValidCategory(select.value) ? select.value : '';
		const next: ListingState = { category, page: 1 };
		render(next);
		window.history.pushState(next, '', listingHref(next, next.page));
	});

	paginationSlot.addEventListener('click', (event) => {
		const target = (event.target as HTMLElement | null)?.closest<HTMLAnchorElement>(
			'a[data-page-number], a[data-page-prev], a[data-page-next]',
		);
		if (!target) return;
		event.preventDefault();
		const state = readState();
		let nextPage = state.page;
		if (target.hasAttribute('data-page-prev')) nextPage = Math.max(1, state.page - 1);
		else if (target.hasAttribute('data-page-next')) nextPage = state.page + 1;
		else nextPage = Number(target.getAttribute('data-page-number') ?? state.page);
		const next: ListingState = { category: state.category, page: nextPage };
		render(next);
		window.history.pushState(next, '', listingHref(next, next.page));
		window.scrollTo(0, 0);
	});

	window.addEventListener('popstate', () => {
		render(readState());
	});

	render(readState());
}
