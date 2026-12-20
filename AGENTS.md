## Development

When starting the dev server, use background mode:

```
astro dev --background
```

Manage the background server with `astro dev stop`, `astro dev status`, and `astro dev logs`.

## Documentation

Full documentation: https://docs.astro.build

Consult these guides before working on related tasks:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Using React, Vue, Svelte, or other framework components](https://docs.astro.build/en/guides/framework-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)
- [Supporting multiple languages](https://docs.astro.build/en/guides/internationalization/)

## Google AdSense (obrigatório em todo blog e artigo)

Todo artigo novo publicado em `/blog/<slug>/`, a home `/` e as páginas de paginação
`/pagina/N/` devem carregar automaticamente o script do Google AdSense com o
publicador `ca-pub-7389204852523305`. Este projeto usa o Caminho B: o script fica
no `<head>` sem depender do consentimento de cookies (apenas o Google Analytics
continua condicionado ao aceite).

Regras:

- O script e a meta tag ficam em um único lugar, `src/components/BaseHead.astro`,
  usando `siteConfig.adsense.client` / `SITE_ADSENSE_CLIENT`
  (`src/consts.ts`). Não cole o `<script>` dentro de arquivos Markdown de artigo
  nem duplique em páginas individuais.
- Toda página indexável deve renderizar:
  `<meta name="google-adsense-account" content="ca-pub-7389204852523305">` e
  `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-7389204852523305" crossorigin="anonymous"></script>`.
  Páginas `noindex` (404) não carregam o script.
- `public/ads.txt` deve conter exatamente:
  `google.com, pub-7389204852523305, DIRECT, f08c47fec0942fa0`.
- Ao criar ou publicar um artigo, confirme que a página gerada em `/blog/<slug>/`
  contém o script e a meta tag do AdSense (eles vêm do layout compartilhado; não é
  preciso editar o artigo).
- O carregador não deve ser inserido dinamicamente de novo em `src/scripts/ads.ts`;
  esse script apenas inicializa os blocos manuais usando o script já presente no
  `<head>`.
- Testes de referência: `tests/google-adsense.spec.ts` (script, meta, `ads.txt`,
  blocos manuais e fallback quando o script é bloqueado).

## SEO de artigos

- Todo artigo em `src/content/blog/` deve ter `title`, `description` (meta
  descrição, até ~160 caracteres), `seoTitle` (até 60 caracteres), `keywords`
  (lista de termos), `pubDate`, `heroImage`, `heroImageAlt`, `category` e
  `draft: false`.
- O `<title>`, `og:title` e `twitter:title` usam `seoTitle` (com o sufixo
  ` | novermelho` apenas quando o total couber em 60 caracteres). O `<h1>` e o
  `headline` do `BlogPosting` mantêm o `title` completo.
- O `BlogPosting` inclui `keywords`; cada artigo tem breadcrumb visível e
  `BreadcrumbList` com Home > categoria > artigo; as páginas de categoria ficam em
  `/categoria/<id>/` (geradas apenas para categorias com artigos publicados) e o
  fim do artigo tem "Leia também" com até 3 artigos relacionados.
- O sitemap inclui `lastmod` dos artigos a partir de `updatedDate`/`pubDate`; a
  meta `google-site-verification` fica em `src/components/BaseHead.astro`.
- Testes de referência: `tests/seo.spec.ts` e `tests/artigos.spec.ts`.
