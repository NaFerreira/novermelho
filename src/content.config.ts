import { defineCollection, reference } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Permite apontar os testes para um acervo isolado (fixtures) sem tocar nos artigos reais.
const blogBase = process.env.BLOG_CONTENT_DIR || './src/content/blog';

const categories = defineCollection({
	// Lista de categorias em JSON; o autor adiciona novas entradas sem alterar código.
	loader: file('./src/data/categories.json'),
	schema: z.object({
		id: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
		nome: z.string().min(1),
	}),
});

const blog = defineCollection({
	loader: glob({ base: blogBase, pattern: '**/*.{md,mdx}' }),
	schema: ({ image }) =>
		z
			.object({
				title: z.string().min(1),
				seoTitle: z.string().min(1).max(60).optional(),
				description: z.string().min(1),
				keywords: z.array(z.string().min(1)).optional(),
				pubDate: z.coerce.date(),
				updatedDate: z.coerce.date().optional(),
				heroImage: z.optional(image()),
				heroImageAlt: z.string().min(1).optional(),
				category: reference('categories'),
				draft: z.boolean().default(true),
				slug: z
					.string()
					.regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
					.optional(),
			})
			.superRefine((data, ctx) => {
				if (data.heroImage && !data.heroImageAlt) {
					ctx.addIssue({
						code: 'custom',
						path: ['heroImageAlt'],
						message: 'heroImageAlt é obrigatório quando heroImage é informado.',
					});
				}
			}),
});

export const collections = { blog, categories };
