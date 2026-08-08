# Editorial Blog and CMS / Vue 3

[Read in English](./README.md)

[![Licença: MIT](https://img.shields.io/badge/Licen%C3%A7a-MIT-blue.svg)](./LICENSE) ![Grátis](https://img.shields.io/badge/pre%C3%A7o-gr%C3%A1tis-brightgreen)

Uma publicação com os dois lados, feita em Vue 3.5, TypeScript, Vite 6 e Tailwind CSS v4: o site que o leitor vê e a redação que o produz. O leitor tem home com destaque, posts cujo corpo é montado a partir de blocos de conteúdo, arquivos por categoria e por autor, busca que mostra o trecho encontrado, arquivo por mês com nuvem de tags e comentários aninhados. A redação tem um CMS com editor de blocos (parágrafo, subtítulo, citação, lista, imagem, código) com reordenação e prévia ao vivo, aba de SEO com simulação do resultado de busca, agendamento, moderação de comentários, biblioteca de mídia, categorias e autores. Dez textos completos vêm como dados iniciais, persistidos no `localStorage`, então nada depende de backend.

Demonstração ao vivo: https://template.dev.br/preview/blog-vue3/

## Páginas incluídas

18 telas, cobrindo o site público e a área autenticada:

- Home: texto em destaque, últimos artigos, cards de categoria, mais lidos, nuvem de tags e formulário da newsletter
- Post: capa, corpo renderizado a partir dos blocos, tempo de leitura, box do autor, tags, textos relacionados e formulário de comentário aninhado
- Categoria: arquivo filtrado por categoria, com paginação e o seletor de categorias
- Autor: bio, links, estatísticas de leitura e tudo que o autor publicou
- Busca: resultados com o trecho encontrado em destaque, mais temas sugeridos
- Arquivo: todos os textos publicados agrupados por mês, com filtro por tag
- Sobre: o que é a publicação, como ela apura, a redação e os números abertos
- Contato: formulário validado com seletor de assunto e a política de correção
- Login e Registro: telas de autenticação isoladas
- Dashboard: leituras acumuladas, posts no mês, comentários pendentes, assinantes, gráficos de leituras e assinantes, mais lidos, agendados e a fila de moderação
- Posts: lista com filtros por status, categoria e autor, busca, e ações rápidas de publicar, destacar e excluir
- Editor de post: quatro abas (conteúdo, publicação, SEO, prévia) com o editor de blocos, tags, capa, agendamento e simulação do resultado de busca
- Categorias: CRUD com cor e contagem de posts
- Comentários: fila de moderação com aprovar, recusar, marcar como spam e excluir
- Mídia: grade da biblioteca com filtro por tipo, busca, drawer de detalhe e cópia da URL
- Autores: CRUD com função, bio, links e estatísticas de leitura por autor
- Configurações: perfil, dados da publicação, notificações, tema e idioma
- Not found: página 404

## Stack

- Vue 3.5 com `<script setup>` e TypeScript 5.7 (strict)
- Tailwind CSS v4 com configuração CSS-first (`@tailwindcss/vite`)
- Vite 6 com `vite-plugin-pwa` 1.3 (PWA instalável, cache offline)
- Vue Router 4.4 com rotas sob demanda e guard `requiresAuth` na área do app
- Pinia 3 com `pinia-plugin-persistedstate`
- vue-i18n 11 com três idiomas (en, es, pt-BR)
- ApexCharts 5 via vue3-apexcharts
- Validação de formulários com VeeValidate 4.15 + Yup 1.7

## Requisitos

- Node.js 18 ou mais novo
- npm

## Como rodar

```bash
npm install
npm run dev
```

O Vite sobe um servidor de desenvolvimento com hot reload. A autenticação é simulada em na store de auth do Pinia, então nenhum backend é necessário. Credenciais de demonstração:

- `redacao@blog.com` / `demo123`

Qualquer e-mail e senha não vazios entram; o par acima é a conta sugerida na tela de login e a dona dos dados de exemplo.

## Build de produção

```bash
npm run build
```

Roda a checagem de tipos do TypeScript e gera o bundle de produção em `dist/`. Para conferir localmente: `npm run preview`.

## Estrutura do projeto

```
src/
├── components/{layout,bl,ui}/
├── data/              types.ts, mock.ts, query.ts
├── i18n/locales/      en.json, es.json, pt-BR.json
├── router/            rotas com o guard de autenticação
├── stores/            auth.ts, ui.ts, blog.ts, editor.ts (Pinia, persistidas)
└── views/{public,app}/
```

## Tema e personalização

O Tailwind CSS v4 é configurado em CSS, não em arquivo JavaScript. A folha de estilo importa o Tailwind, declara a variante dark e define os tokens de design dentro de `@theme`: a fonte Outfit, breakpoints extras e a rampa da cor da marca (`--color-brand-25` até `--color-brand-950`). Os tokens semânticos de superfície usam o prefixo `--tx-`. O modo escuro é uma classe no elemento raiz, alternada em tempo de execução e persistida. As cores das categorias são dados, então acrescentar uma categoria é mudança de dado, não de template.

## Internacionalização

Três idiomas acompanham o template: inglês, espanhol e português do Brasil. O idioma do navegador é detectado no primeiro acesso e o seletor no header persiste a escolha. Datas e contagens de leitura são formatadas conforme o idioma.

## O mesmo sistema em outras stacks

O mesmo sistema existe em cinco stacks, todas com as mesmas telas e a mesma identidade visual, e todas gratuitas:

- React 19: https://github.com/danilo62x/blog-react
- Angular 19: https://github.com/danilo62x/blog-angular
- Laravel 11 + Blade: https://github.com/danilo62x/blog-laravel
- Static HTML: https://github.com/danilo62x/blog-html

O catálogo completo de templates gratuitos e pagos está em https://template.dev.br

## Apoie o projeto

Este template é gratuito e licenciado sob MIT. Se ele te poupar tempo, você pode apoiar o trabalho com uma doação em https://template.dev.br/doar?template=blog-vue3

## Licença

[MIT](./LICENSE), copyright 2026 Danilo Quinelato.
