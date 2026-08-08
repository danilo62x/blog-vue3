# Editorial Blog and CMS / Vue 3

[Leia em português](./README.pt-BR.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE) ![Free](https://img.shields.io/badge/price-free-brightgreen)

A publication with both of its sides, built with Vue 3.5, TypeScript, Vite 6 and Tailwind CSS v4: the site a reader sees and the newsroom that produces it. Readers get a homepage with a featured piece, articles whose body is built from content blocks, category and author archives, a search that shows the matching excerpt, a monthly archive with a tag cloud and threaded comments. Editors get a CMS with a block editor (paragraph, heading, quote, list, image, code) with reordering and a live preview, an SEO tab with a search-result preview, scheduling, comment moderation, a media library, categories and authors. Ten full articles ship as seed data, persisted to `localStorage`, so nothing needs a backend.

Live preview: https://template.dev.br/preview/blog-vue3/

## Pages included

18 screens, covering the public site and the authenticated area:

- Home: featured piece, latest articles, category cards, most read, tag cloud and newsletter form
- Post: cover, body rendered from content blocks, reading time, author box, tags, related pieces and a threaded comment form
- Category: archive filtered by category, with pagination and the category switcher
- Author: bio, links, reading stats and everything the author published
- Search: results with the matching excerpt highlighted, plus suggested topics
- Archive: every published piece grouped by month, filterable by tag
- About: what the publication is, how it reports, the newsroom and open numbers
- Contact: validated form with a subject picker and the corrections policy
- Login and Register: standalone auth screens
- Dashboard: total reads, posts this month, pending comments, subscribers, reads and subscriber charts, most read, scheduled posts and the moderation queue
- Posts: list with filters by status, category and author, search, and quick publish, feature and delete actions
- Post editor: four tabs (content, publishing, SEO, preview) with the block editor, tags, cover, scheduling and a search-result preview
- Categories: CRUD with colour and post count
- Comments: moderation queue with approve, reject, mark as spam and delete
- Media: library grid with kind filter, search, detail drawer and URL copy
- Authors: CRUD with role, bio, links and per-author reading stats
- Settings: profile, publication details, notifications, theme and language
- Not found: 404 page

## Tech stack

- Vue 3.5 with `<script setup>` and TypeScript 5.7 (strict)
- Tailwind CSS v4 with CSS-first configuration (`@tailwindcss/vite`)
- Vite 6 with `vite-plugin-pwa` 1.3 (installable PWA, offline cache)
- Vue Router 4.4 with lazy routes and a `requiresAuth` guard on the app area
- Pinia 3 with `pinia-plugin-persistedstate`
- vue-i18n 11 with three locales (en, es, pt-BR)
- ApexCharts 5 via vue3-apexcharts
- VeeValidate 4.15 + Yup 1.7 form validation

## Requirements

- Node.js 18 or newer
- npm

## Getting started

```bash
npm install
npm run dev
```

Vite starts a dev server with hot reload. Authentication is simulated in the Pinia auth store, so no backend is needed. Demo credentials:

- `redacao@blog.com` / `demo123`

Any non-empty email and password logs in; the pair above is the account suggested on the login screen and the one the seed data belongs to.

## Build for production

```bash
npm run build
```

Runs the TypeScript check and writes the production bundle to `dist/`. Preview it locally with `npm run preview`.

## Project structure

```
src/
├── components/{layout,bl,ui}/
├── data/              types.ts, mock.ts, query.ts
├── i18n/locales/      en.json, es.json, pt-BR.json
├── router/            rotas com o guard de autenticação
├── stores/            auth.ts, ui.ts, blog.ts, editor.ts (Pinia, persistidas)
└── views/{public,app}/
```

## Theming and customization

Tailwind CSS v4 is configured in CSS, not in a JavaScript config file. The stylesheet imports Tailwind, declares the dark variant and defines the design tokens inside `@theme`: the Outfit font family, extra breakpoints and the brand color ramp (`--color-brand-25` through `--color-brand-950`). Semantic surface tokens use the `--tx-` prefix. Dark mode is a class on the root element, toggled at runtime and persisted. Category colours are data, so adding a category is a data change rather than a template change.

## Internationalization

Three locales ship with the template: English, Spanish and Brazilian Portuguese. The browser language is detected on first load and the header switcher persists the choice. Dates and read counts are formatted per locale.

## The same system in other stacks

The same system exists in five stacks, all sharing the screens and the visual identity, and all of them are free:

- React 19: https://github.com/danilo62x/blog-react
- Angular 19: https://github.com/danilo62x/blog-angular
- Laravel 11 + Blade: https://github.com/danilo62x/blog-laravel
- Static HTML: https://github.com/danilo62x/blog-html

The full catalog of free and paid templates is at https://template.dev.br

## Support this project

This template is free and MIT licensed. If it saves you time, you can support the work with a donation at https://template.dev.br/doar?template=blog-vue3

## License

[MIT](./LICENSE), copyright 2026 Danilo Quinelato.
