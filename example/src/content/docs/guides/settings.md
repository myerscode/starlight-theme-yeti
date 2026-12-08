---
title: Theme Settings
description: Every plugin option, the linkableGroups helper, and sidebar icon syntax
sidebar:
  order: 2
---

### `notFoundImage`

The theme brands the built-in 404 page with its own artwork. Point it at your own image, or turn it off:

```js
// Path relative to your project root
starlightThemeYeti({ notFoundImage: './src/assets/not-found.svg' })

// or disable the image entirely
starlightThemeYeti({ notFoundImage: false })
```

A `404.md` in your project that sets a `hero.image` always wins over this option.

## Code block theming

The plugin also configures [Expressive Code](https://expressive-code.com/) so code blocks match the rest of the theme:

- Syntax themes: `github-light-default` and `github-dark-default`
- Chrome tokens: `--sl-color-gray-5` borders, `0.5rem` radius, accent-coloured active tab indicator, no drop shadow, 40% text-marker background opacity

Anything you set in Starlight's `expressiveCode` config is deep-merged over the theme's values, so your customisations win:

```js
starlight({
  plugins: [starlightThemeYeti()],
  // Swap the Shiki themes without losing the theme's chrome overrides
  expressiveCode: { themes: ['vitesse-dark', 'vitesse-light'] },
})
```

Set `expressiveCode: false` in Starlight to disable Expressive Code entirely — the plugin respects it.

## Plugin options

### `overrides`

Controls the 18 component overrides the theme registers.

```js
starlightThemeYeti({
  overrides: {
    // Replace a theme component with your own
    Footer: './src/components/MyFooter.astro',

    // Disable an override and fall back to Starlight's default
    Hero: false,
  },
})
```

Resolution order for each component:

1. `false` — the theme override is skipped; Starlight's built-in component renders
2. A path string — your component renders instead of the theme's
3. Unset — the theme's component renders
4. Anything in Starlight's own `components` config wins over all of the above

See the [Components](/components/) section for what each override does.

### `palette`

Every colour in the theme comes from Starlight's `--sl-color-*` tokens, and `palette` picks the preset that defines them for both light and dark mode:

- `yeti` (default) — monochrome silver: slate grays with a slate accent
- `black` — black and white: a near-black page in dark mode; black text, buttons, links, banner and active sidebar item in light mode
- `blue`, `green`, `orange`, `purple`, `red`, `yellow` — a mid-strength accent on grays tinted to match

```js
starlightThemeYeti({ palette: 'blue' })
```

See [Colour Palettes](/guides/palettes/) for screenshots of each preset. Only the selected palette is bundled into the theme's stylesheet, so there is no additional CSS request. An unknown value throws at build time.

To tweak a preset, declare the `--sl-color-*` tokens you want to change in your own `customCss`, which is loaded after the palette:

```css
/* src/styles/custom.css */
:root {
  --sl-color-accent: #0b6e4f;
}
:root[data-theme='light'] {
  --sl-color-accent: #0a5c42;
}
```

Keep these declarations unlayered, as above. The palette's own rules are unlayered, so they beat anything inside a cascade layer regardless of load order; in particular, Tailwind `@theme { --color-accent-* }` variables land in `@layer theme` and will not override the palette.

### `headerLinks`

Adds top-level navigation links to the header, between the site title and search. Labels accept the same `[icon-set:name] Text` syntax as the sidebar, the link matching the current page is highlighted, and external URLs open in a new tab. The links are hidden on small screens, where the mobile menu covers navigation.

```js
starlightThemeYeti({
  headerLinks: [
    { label: '[lucide:book-open] Guides', href: '/guides/' },
    { label: '[lucide:package] npm', href: 'https://www.npmjs.com/package/@myerscode/starlight-theme-yeti' },
  ],
})
```

### `pageActions`

Adds actions to the page footer next to the edit link. `copyMarkdown` copies the page's Markdown source to the clipboard, useful for pasting into an AI assistant. `openInChatGPT` and `openInClaude` open the assistant with a prompt pointing at the page's URL; they need Astro's `site` option to build that URL and are hidden without it.

```js
export default defineConfig({
  site: 'https://docs.example.com',
  integrations: [
    starlight({
      plugins: [
        starlightThemeYeti({
          pageActions: { copyMarkdown: true, openInChatGPT: true, openInClaude: true },
        }),
      ],
    }),
  ],
})
```

### `changelog`

Point the theme at a Markdown changelog written in the [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) format and it renders the file as a styled page inside the normal Starlight frame: each release is a row with the version and date on the left and the notes on the right, with `Added`, `Changed`, `Deprecated`, `Removed`, `Fixed` and `Security` sections shown as coloured badges. The right-hand table of contents lists the versions, `[Unreleased]` is highlighted and `[YANKED]` releases are flagged. Reference definitions at the bottom of the file (`[1.1.0]: https://…/compare/v1.0.0...v1.1.0`) turn each version into a link, as on this site's [Changelog](/changelog/).

```js
// A string is shorthand for `{ file }`
starlightThemeYeti({ changelog: './CHANGELOG.md' })

// Omitted or `false` (the default) means no changelog page
starlightThemeYeti({ changelog: false })

// or with every option
starlightThemeYeti({
  changelog: {
    file: './CHANGELOG.md',              // relative to your project root; must exist
    slug: 'changelog',                   // page is served at /changelog/ (default)
    label: '[lucide:history] Changelog', // sidebar label; `[icon-set:name]` icons work (default)
    showInFooter: true,                  // also link to it next to "Edit page" (default: false)
  },
})
```

The link is appended as the **last** entry of your `sidebar` config. If you leave `sidebar` unset and let Starlight autogenerate it, there is nothing to append to: the plugin logs a warning and the page is still built and reachable at its URL (and from the footer with `showInFooter`). A missing file or a `slug` that is not lowercase letters, digits, hyphens and `/` fails the build with a clear error.

The page is served at a single root-locale route; there are no per-locale changelogs.

### `version`

Shows a small version badge beside the site title, as in this site's header. When a [`changelog`](#changelog) is set the badge links to it. It is hidden on phones, where the header has no room.

```js
// Read the latest release from the changelog (the first `##` heading that is not Unreleased)
starlightThemeYeti({ changelog: './CHANGELOG.md', version: true })

// or show a fixed value; a bare number gets a `v` prefix
starlightThemeYeti({ version: '2.0.0' })   // shows v2.0.0
starlightThemeYeti({ version: 'Beta' })    // shows Beta

// Omitted or `false` (the default) means no badge
starlightThemeYeti({ version: false })
```

With `version: true` and no changelog, or a changelog with no released version yet, the build logs a warning and shows no badge.

### `license`

Renders the project's licence as a page inside the normal Starlight frame, linked from the sidebar in the same way as the changelog. A plain-text `LICENSE` is shown as preformatted text with its line breaks kept; a Markdown file (`.md`) is rendered as Markdown, and its `# Heading` becomes the page title. This site's [License](/license/) page is built from the repo's `LICENSE`.

```js
// A string is shorthand for `{ file }`
starlightThemeYeti({ license: './LICENSE' })

// Omitted or `false` (the default) means no licence page
starlightThemeYeti({ license: false })

// or with every option
starlightThemeYeti({
  license: {
    file: './LICENSE',                // relative to your project root; must exist
    slug: 'license',                  // page is served at /license/ (default)
    label: '[lucide:scale] License',  // sidebar label; `[icon-set:name]` icons work (default)
    showInFooter: true,               // also link to it next to "Edit page" (default: false)
  },
})
```

Placement works like `changelog`: point a sidebar entry at it (`slug: 'license'` or `link: '/license/'`) to choose its position and label, otherwise it is appended after everything else. A missing file, an invalid `slug`, or a `slug` shared with the changelog fails the build with a clear error.

## `linkableGroups` sidebar helper

Starlight group headings are plain text by default. `linkableGroups` pre-processes your sidebar so groups with a `slug` get clickable headings:

```js
import { linkableGroups } from '@myerscode/starlight-theme-yeti/sidebar';

sidebar: linkableGroups([
  // Group heading links to /guides/, with hand-picked items
  { label: 'Guides', slug: 'guides', items: [
    { label: 'Getting Started', slug: 'guides/getting-started' },
  ]},

  // Group heading links to /components/, items autogenerated from the directory
  { label: 'Components', slug: 'components', autogenerate: { directory: 'components' } },

  // Plain autogenerate without a slug still works
  { label: 'Reference', autogenerate: { directory: 'reference' } },
])
```

The **Guides** and **Components** groups in this site's sidebar demonstrate both linked variants. Add `collapsed: true` to any group to start it collapsed — **Components** does.

## Sidebar icons

Any sidebar label can start with an `[icon-set:name]` token, rendered by the `SidebarSublist` override via [astro-icon](https://www.astroicon.dev/):

```js
{ label: '[lucide:rocket] Welcome', slug: '' }
```

This site uses [Lucide](https://lucide.dev/) icons (`@iconify-json/lucide`). Install a different Iconify set to use another prefix.

## Page frontmatter the theme styles

| Frontmatter | Component | Demo |
|-------------|-----------|------|
| `banner.content` | `Banner` | [Showcase](/showcase/) |
| `template: splash` + `hero` | `Hero`, `CallToAction` | [Home](/) |
| `lastUpdated` | `LastUpdated` | Footer of every page |
| `prev` / `next` | `Pagination` | Bottom of every page |
