import {
	SITE_AUTHOR,
	SITE_AUTHOR_PATH,
	SITE_DESCRIPTION,
	SITE_LOGO,
	SITE_OG_IMAGE,
	SITE_TITLE,
} from '../consts';

export type JsonLd = Record<string, unknown>;

/** JSON seguro para embutir em `<script type="application/ld+json">`. */
export function serializeJsonLd(data: JsonLd | JsonLd[]): string {
	return JSON.stringify(data)
		.replace(/</g, '\\u003c')
		.replace(/>/g, '\\u003e')
		.replace(/&/g, '\\u0026')
		.replace(/\u2028/g, '\\u2028')
		.replace(/\u2029/g, '\\u2029');
}

/** Origem do site sem barra final (ex.: `https://novermelho.blog.naferreira.com.br`). */
export function siteOrigin(site: URL | undefined, fallback: URL): string {
	const base = site ?? fallback;
	return new URL('/', base).toString().replace(/\/$/, '');
}

export function absoluteUrl(site: URL | undefined, fallback: URL, path: string): string {
	const base = site ?? fallback;
	return new URL(path, base).toString();
}

export function publisherLd(origin: string): JsonLd {
	return {
		'@type': 'Organization',
		'@id': `${origin}/#organization`,
		name: SITE_TITLE,
		url: `${origin}/`,
		logo: {
			'@type': 'ImageObject',
			url: `${origin}${SITE_LOGO}`,
			width: 512,
			height: 512,
		},
	};
}

export function globalGraphLd(origin: string): JsonLd {
	return {
		'@context': 'https://schema.org',
		'@graph': [
			publisherLd(origin),
			{
				'@type': 'WebSite',
				'@id': `${origin}/#website`,
				name: SITE_TITLE,
				url: `${origin}/`,
				description: SITE_DESCRIPTION,
				inLanguage: 'pt-BR',
				publisher: { '@id': `${origin}/#organization` },
			},
		],
	};
}

export function blogPostingLd(input: {
	origin: string;
	url: string;
	title: string;
	description: string;
	datePublished: string;
	dateModified: string;
	categoryName?: string | null;
	keywords?: string[] | null;
	imageUrl: string;
	imageWidth?: number | null;
	imageHeight?: number | null;
}): JsonLd {
	const image: JsonLd = { '@type': 'ImageObject', url: input.imageUrl };
	if (input.imageWidth) image.width = input.imageWidth;
	if (input.imageHeight) image.height = input.imageHeight;

	const post: JsonLd = {
		'@context': 'https://schema.org',
		'@type': 'BlogPosting',
		'@id': `${input.url}#article`,
		headline: input.title,
		description: input.description,
		url: input.url,
		mainEntityOfPage: { '@type': 'WebPage', '@id': input.url },
		datePublished: input.datePublished,
		dateModified: input.dateModified,
		inLanguage: 'pt-BR',
		isAccessibleForFree: true,
		image: [image],
		author: {
			'@type': 'Person',
			name: SITE_AUTHOR,
			url: `${input.origin}${SITE_AUTHOR_PATH}`,
		},
		publisher: publisherLd(input.origin),
		isPartOf: { '@id': `${input.origin}/#website` },
	};
	if (input.categoryName) post.articleSection = input.categoryName;
	if (input.keywords && input.keywords.length > 0) post.keywords = input.keywords.join(', ');
	return post;
}

export function collectionPageLd(input: {
	origin: string;
	url: string;
	name: string;
	description: string;
}): JsonLd {
	return {
		'@context': 'https://schema.org',
		'@type': 'CollectionPage',
		'@id': `${input.url}#collection`,
		url: input.url,
		name: input.name,
		description: input.description,
		inLanguage: 'pt-BR',
		isPartOf: { '@id': `${input.origin}/#website` },
	};
}

export function breadcrumbLd(items: Array<{ name: string; url: string }>): JsonLd {
	return {
		'@context': 'https://schema.org',
		'@type': 'BreadcrumbList',
		itemListElement: items.map((item, index) => ({
			'@type': 'ListItem',
			position: index + 1,
			name: item.name,
			item: item.url,
		})),
	};
}

export function blogLd(input: {
	origin: string;
	url: string;
	description: string;
	posts: Array<{ slug: string; title: string; pubDate: Date }>;
}): JsonLd {
	const authorUrl = `${input.origin}${SITE_AUTHOR_PATH}`;
	const data: JsonLd = {
		'@context': 'https://schema.org',
		'@type': 'Blog',
		'@id': `${input.origin}/#blog`,
		name: SITE_TITLE,
		url: input.url,
		description: input.description,
		inLanguage: 'pt-BR',
		isPartOf: { '@id': `${input.origin}/#website` },
		publisher: { '@id': `${input.origin}/#organization` },
	};
	if (input.posts.length > 0) {
		data.blogPost = input.posts.map((post) => ({
			'@type': 'BlogPosting',
			'@id': `${input.origin}/blog/${post.slug}/#article`,
			headline: post.title,
			url: `${input.origin}/blog/${post.slug}/`,
			datePublished: post.pubDate.toISOString(),
			author: { '@type': 'Person', name: SITE_AUTHOR, url: authorUrl },
		}));
	}
	return data;
}

export function aboutPageLd(input: {
	origin: string;
	url: string;
	name: string;
	description: string;
	email?: string | null;
}): JsonLd {
	const person: JsonLd = {
		'@type': 'Person',
		'@id': `${input.origin}/#author`,
		name: SITE_AUTHOR,
		url: `${input.origin}${SITE_AUTHOR_PATH}`,
	};
	if (input.email) person.email = input.email;
	return {
		'@context': 'https://schema.org',
		'@type': 'AboutPage',
		'@id': `${input.url}#about`,
		url: input.url,
		name: input.name,
		description: input.description,
		inLanguage: 'pt-BR',
		isPartOf: { '@id': `${input.origin}/#website` },
		mainEntity: person,
	};
}

export { SITE_OG_IMAGE };
