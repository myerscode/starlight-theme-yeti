---
title: Component Showcase
description: Typography, code blocks, tables, lists, and admonitions as styled by the theme
# Show fourth-level headings in the table of contents too
tableOfContents:
  maxHeadingLevel: 4
banner:
  content: 'This is the <strong>Banner</strong> component — set via <code>banner.content</code> frontmatter on any page.'
---

Everything on this page is rendered by the `MarkdownContent`, `PageTitle`, `ContentPanel`, and `TableOfContents` overrides. The banner above comes from the `Banner` override.

## Typography

### Third-level heading

#### Fourth-level heading

Regular paragraph text with **bold**, *italic*, `inline code`, and [a link](../guides/).

> Blockquotes look like this. Useful for callouts and important notes.

## Code Blocks

Rendered by [Expressive Code](https://expressive-code.com/) with the `github-light-default` / `github-dark-default` themes — see [Theme Settings](../guides/settings/#code-block-theming) to swap them.

```typescript title="index.ts" ins={5} del={2} {8-9}
import starlightThemeYeti from '@myerscode/starlight-theme-yeti';
import unused from 'somewhere';

interface YetiThemeConfig {
  notFoundImage?: string | false;
  overrides?: Partial<Record<string, string | false>>;
}

const plugin = starlightThemeYeti({ overrides: { Hero: false } });
```


```yaml frame="terminal" title="terminal"
pnpm install @myerscode/starlight-theme-yeti
pnpm dev
```

## Tables

| Component | Role | Disable with |
|-----------|------|--------------|
| `Header` | Top navigation bar | `overrides: { Header: false }` |
| `Sidebar` | Navigation sidebar | `overrides: { Sidebar: false }` |
| `Hero` | Splash page hero | `overrides: { Hero: false }` |
| `Footer` | Page footer | `overrides: { Footer: false }` |

A table wider than the column scrolls inside it instead of pushing the page wider:

| Method | Fully qualified name | Returns | Example |
|--------|----------------------|---------|---------|
| `rupert()` | `Myerscode\Corgis\Pack\Rupert::giveTreatsAndDecideOnZoomies()` | `Myerscode\Corgis\Pack\Rupert` | `$pack->rupert('Rupert',treats:5,zoomies:false)` |
| `gerald()` | `Myerscode\Corgis\Pack\Gerald::filterToysByCallback()` | `array<int,Myerscode\Corgis\Toy>` | `$pack->gerald(['ball','rope'],fn($t)=>$t!=='rope')` |

## Lists

### Unordered

- Sidebar with icons and collapsible groups
- Light/dark/system theme toggle
- Prev/next pagination cards
  - With directional arrows
  - Styled borders and hover states
- Full-text search via Pagefind

### Ordered

1. Install the theme package
2. Register the plugin in `astro.config.mjs`
3. Add `[lucide:*]` icons to sidebar labels
4. Build

## Badges and Inline Images

Badge rows written on consecutive lines, as in a README, stay on one line:

[![Latest Stable Version](https://img.shields.io/badge/stable-1.3.0-blue)](https://www.npmjs.com/package/@myerscode/starlight-theme-yeti)
[![License](https://img.shields.io/badge/license-MIT-green)](https://github.com/myerscode/starlight-theme-yeti/blob/main/LICENSE)
![Tests](https://img.shields.io/badge/tests-passing-brightgreen)
![Coverage](https://img.shields.io/badge/coverage-100%25-brightgreen)

### [Linked heading](../guides/)

A heading that is a link, as READMEs often write them, keeps the heading style and underlines on hover.

### Method reference

A third-level heading directly followed by a paragraph, then a code block.

```php
$bag->map(fn ($item) => $item * 2);
```

#### Parameters

A fourth-level heading followed by a list.

- `$callback` runs for every item
- `$keys` also passes the key

## Horizontal Rule

---

## Admonitions

:::note
This is a **note** — general information the reader should be aware of.
:::

:::tip
This is a **tip** — a helpful suggestion or best practice.
:::

:::caution
This is a **caution** — something to watch out for.
:::

:::danger
This is a **danger** warning — a critical issue that could cause problems.
:::
