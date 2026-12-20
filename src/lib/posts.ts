import { getCollection, type CollectionEntry } from 'astro:content';
import type { ImageMetadata } from 'astro';
import categoriesOrder from '../data/categories.json';

export const POSTS_PER_PAGE = 9;
export const FALLBACK_CATEGORY = 'Sem categoria';

export type BlogEntry = CollectionEntry<'blog'>;
export type CategoryEntry = CollectionEntry<'categories'>;

export interface CategoryView {
	id: string;
	nome: string;
}

export interface CardData {
	slug: string;
	title: string;
	description: string;
	pubDate: Date;
	categorySlug: string | null;
	categoryName: string;
	heroImage: ImageMetadata | null;
	heroImageAlt: string | null;
}

/** Categorias na ordem do arquivo `src/data/categories.json`. */
export async function getCategories(): Promise<CategoryEntry[]> {
	const categories = await getCollection('categories');
	const order = new Map<string, number>(
		(categoriesOrder as Array<{ id: string }>).map((category, index) => [category.id, index]),
	);
	return categories.sort(
		(a, b) => (order.get(a.id) ?? Number.MAX_SAFE_INTEGER) - (order.get(b.id) ?? Number.MAX_SAFE_INTEGER),
	);
}

export async function getCategoryMap(): Promise<Map<string, string>> {
	const categories = await getCategories();
	return new Map(categories.map((category) => [category.id, category.data.nome]));
}

/** Artigos publicados (`draft !== true`), do mais recente para o mais antigo. */
export async function getPublishedPosts(): Promise<BlogEntry[]> {
	const posts = await getCollection('blog', ({ data }) => data.draft !== true);
	return posts.sort((a, b) => {
		const byDate = b.data.pubDate.valueOf() - a.data.pubDate.valueOf();
		return byDate !== 0 ? byDate : a.id.localeCompare(b.id);
	});
}

/** O schema `reference('categories')` transforma o valor em `{ id, collection }`. */
export function getCategoryId(post: BlogEntry): string {
	const reference: unknown = post.data.category;
	if (typeof reference === 'string') return reference;
	if (reference && typeof reference === 'object' && 'id' in reference) {
		return String((reference as { id: unknown }).id);
	}
	return '';
}

/** Outros artigos publicados: primeiro os da mesma categoria, depois os mais recentes. */
export function getRelatedPosts(current: BlogEntry, allPosts: BlogEntry[], limit = 3): BlogEntry[] {
	const currentCategory = getCategoryId(current);
	const others = allPosts.filter((post) => post.id !== current.id);
	const sameCategory = others.filter((post) => getCategoryId(post) === currentCategory);
	const remaining = others.filter((post) => getCategoryId(post) !== currentCategory);
	return [...sameCategory, ...remaining].slice(0, limit);
}

export function toCardData(post: BlogEntry, categoryMap: Map<string, string>): CardData {
	const categoryId = getCategoryId(post);
	const categoryName = categoryMap.get(categoryId) ?? FALLBACK_CATEGORY;
	return {
		slug: post.id,
		title: post.data.title,
		description: post.data.description,
		pubDate: post.data.pubDate,
		categorySlug: categoryMap.has(categoryId) ? categoryId : null,
		categoryName,
		heroImage: post.data.heroImage ?? null,
		heroImageAlt: post.data.heroImageAlt ?? null,
	};
}

export interface ListingData {
	posts: Array<{
		slug: string;
		title: string;
		description: string;
		pubDate: string;
		categorySlug: string | null;
		categoryName: string;
		heroImage: { src: string; alt: string; width: number; height: number } | null;
	}>;
	categories: CategoryView[];
}

/** JSON seguro para embutir dentro de `<script type="application/json">`. */
export function serializeListingData(posts: CardData[], categories: CategoryView[]): string {
	const data: ListingData = {
		posts: posts.map((post) => ({
			slug: post.slug,
			title: post.title,
			description: post.description,
			pubDate: post.pubDate.toISOString(),
			categorySlug: post.categorySlug,
			categoryName: post.categoryName,
			heroImage: post.heroImage
				? {
						src: post.heroImage.src,
						alt: post.heroImageAlt ?? '',
						width: post.heroImage.width,
						height: post.heroImage.height,
					}
				: null,
		})),
		categories,
	};
	return JSON.stringify(data)
		.replace(/</g, '\\u003c')
		.replace(/>/g, '\\u003e')
		.replace(/&/g, '\\u0026')
		.replace(/\u2028/g, '\\u2028')
		.replace(/\u2029/g, '\\u2029');
}
