<picture>
  <source media="(prefers-color-scheme: dark)" srcset="art/starlight-theme-yeti-banner-dark.png">
  <img alt="starlight-theme-yeti" src="art/starlight-theme-yeti-banner-light.png">
</picture>

# @myerscode/starlight-theme-yeti

A clean, modern [Starlight](https://starlight.astro.build/) theme with Tailwind CSS styling, icon support, and collapsible linked sidebar groups.

## Features

- Tailwind CSS v4 styling
- Icon support via [`astro-icon`](https://www.astroicon.dev/) (use `[lucide:name]` syntax in sidebar labels)
- Collapsible, linkable sidebar groups
- Branded 404 page out of the box — add your own `src/content/docs/404.md` to replace it
- Colour palettes via the `palette` option: `yeti` (default, monochrome silver) or `black`, `blue`, `green`, `orange`, `purple`, `red` or `yellow`
- Changelog page via the `changelog` option: renders a [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) file with per-release badges, linked from the sidebar (auto-generated or custom)
- Licence page via the `license` option: renders a plain-text `LICENSE` or Markdown file, placed and linked like the changelog
- Version badge beside the site title via the `version` option: a fixed value, or `true` to read the latest release from the changelog
- Header navigation via the `headerLinks` option, with icon support and current-page highlighting
- Page actions via the `pageActions` option: copy the page as Markdown, or open it in ChatGPT or Claude
- Custom components: header, sidebar, pagination, table of contents, hero, footer and more

## Installation

```sh
npm install @myerscode/starlight-theme-yeti
```

This theme ships as source (`.ts` / `.astro`). You also need the peer dependencies installed in your project:

```sh
npm install @astrojs/starlight astro
```

## Usage

Add the theme as a Starlight plugin in your `astro.config.mjs`, and wire up Tailwind and icons:

```js
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import icon from 'astro-icon';
import tailwindcss from '@tailwindcss/vite';
import starlightThemeYeti from '@myerscode/starlight-theme-yeti';
import { linkableGroups } from '@myerscode/starlight-theme-yeti/sidebar';

export default defineConfig({
  vite: {
    plugins: [tailwindcss()],
  },
  integrations: [
    icon(),
    starlight({
      title: 'My Docs',
      plugins: [starlightThemeYeti()],
      customCss: ['./src/styles/tailwind.css'],
      sidebar: linkableGroups([
        { label: '[lucide:rocket] Welcome', slug: '' },
      ]),
    }),
  ],
});
```

Create `./src/styles/tailwind.css` in your project (the Tailwind entry lives in the consuming project, not the theme):

```css
@layer base, starlight, theme, components, utilities;
@import '@astrojs/starlight-tailwind';
@import 'tailwindcss/theme.css' layer(theme);
@import 'tailwindcss/utilities.css' layer(utilities);
```

## Code blocks

The theme configures [Expressive Code](https://expressive-code.com/) with:

- **Themes**: `github-light-default` and `github-dark-default`
- **Style tokens**: border and radius matching the theme (`--sl-color-gray-5`, `0.5rem`), accent-coloured active tab indicator, no drop shadow, 40% text-marker opacity

Everything is overridable — set `expressiveCode` in your Starlight config and your values win. Set `expressiveCode: false` to disable Expressive Code entirely.

```js
starlight({
  plugins: [starlightThemeYeti()],
  // Pick different Shiki themes — your values override the theme's defaults
  expressiveCode: { themes: ['vitesse-dark', 'vitesse-light'] },
})
```

## Configuration

The plugin accepts an optional config object to override individual components:

```js
starlightThemeYeti({
  overrides: {
    // Replace a component with your own
    Footer: './src/components/MyFooter.astro',
    // Disable an override and fall back to Starlight's default
    Hero: false,
  },
  // Image for the built-in 404 page: a path relative to your project root,
  // or `false` to disable it. Defaults to the theme's artwork.
  notFoundImage: './src/assets/not-found.svg',
  // Colour palette: 'yeti' (default) | 'black' | 'blue' | 'green' | 'orange' | 'purple' | 'red' | 'yellow'.
  palette: 'blue',
  // Keep a Changelog file rendered at /changelog/ and linked from the sidebar
  // (a string is shorthand for `{ file }`; `slug`, `label` and `showInFooter` are optional).
  changelog: { file: './CHANGELOG.md', showInFooter: true },
  // Licence rendered at /license/ and linked from the sidebar: a plain-text LICENSE
  // or a Markdown file (same options as `changelog`; default label `[lucide:scale] License`).
  license: './LICENSE',
  // Version badge beside the title, linking to the changelog: `true` reads the latest
  // release from the changelog file, or pass a fixed value such as '1.4.0' (shown as written).
  version: true,
})
```

### Changelog and licence placement

The changelog and licence links work with both sidebar modes (the examples below use the changelog; the licence works the same with `slug: 'license'`):

- **Auto-generated sidebar** (no `sidebar` config): the link is appended to the end of the navigation.
- **Custom sidebar**: the link is appended to the end by default. To position it yourself, add an entry pointing at the changelog anywhere in your sidebar — the theme wires it to the rendered page, keeping your position and label:

  ```js
  sidebar: [
    { label: 'Guides', items: [{ autogenerate: { directory: 'guides' } }] },
    { label: '[lucide:history] Release Notes', slug: 'changelog' },
    { label: 'Reference', items: [{ autogenerate: { directory: 'reference' } }] },
  ],
  ```

  Either `slug: 'changelog'` or `link: '/changelog/'` is recognised (matching your `changelog.slug` if customised). The changelog is an injected route rather than a content page, so without this rewiring a bare `slug` entry would fail Starlight's validation.

If you replace the theme's `Sidebar` component via `overrides` and use an auto-generated sidebar, the theme can't add the link for you — define `sidebar` or set `showInFooter: true`.

## Example

A demo site showcasing every component and setting lives in [`example/`](./example/), and is published at **[myerscode.github.io/starlight-theme-yeti](https://myerscode.github.io/starlight-theme-yeti/)** by the `Deploy demo` workflow on every change to `main`. It consumes the theme source directly, so it doubles as a development playground (served under `/starlight-theme-yeti/`, the same base path as on GitHub Pages):

```sh
pnpm install
cd example && pnpm dev
```

## License

MIT
