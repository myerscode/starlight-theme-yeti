/**
 * Example site for @myerscode/starlight-theme-yeti.
 *
 * Demonstrates every theme setting: the plugin, the `overrides` option,
 * the `linkableGroups` sidebar helper, `[lucide:*]` sidebar icons and the
 * `changelog` page.
 */
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import icon from 'astro-icon';
import tailwindcss from '@tailwindcss/vite';
import starlightThemeYeti from '@myerscode/starlight-theme-yeti';
import { linkableGroups } from '@myerscode/starlight-theme-yeti/sidebar';

export default defineConfig({
  site: 'https://myerscode.github.io/starlight-theme-yeti',
  // Served from the repository's GitHub Pages subpath; links in the content are relative
  base: '/starlight-theme-yeti',
  vite: {
    plugins: [tailwindcss()],
  },
  integrations: [
    icon(),
    starlight({
      title: 'Yeti Theme',
      description: 'Demo site for the @myerscode/starlight-theme-yeti Starlight theme',
      // Site favicon (adapts to light/dark via currentColor)
      favicon: '/favicon.svg',
      // Logo shown in the header, with separate light/dark variants
      logo: {
        light: './src/assets/logo-light.svg',
        dark: './src/assets/logo-dark.svg',
      },
      // Header GitHub icon (Header component)
      social: [
        { label: 'GitHub', icon: 'github', href: 'https://github.com/myerscode/starlight-theme-yeti' },
      ],
      // Footer metadata (EditLink + LastUpdated components)
      editLink: {
        baseUrl: 'https://github.com/myerscode/starlight-theme-yeti/edit/main/example/',
      },
      lastUpdated: true,
      // linkableGroups makes group headings clickable; [lucide:*] renders icons
      sidebar: linkableGroups([
        { label: '[lucide:home] Welcome', slug: '' },
        // Sidebar badges and link attrs are passed through to the theme's sidebar
        { label: '[lucide:sparkles] Showcase', slug: 'showcase', badge: { text: 'New', variant: 'tip' } },
        // The changelog is an injected route, not a content page: the theme
        // rewires this entry to the rendered page, keeping its position and label.
        // Omit it and the link is appended to the end of the sidebar instead.
        { label: '[lucide:history] Release Notes', slug: 'changelog' },
        {
          // Group with slug + items: heading links to guides/index
          label: '[lucide:book-open] Guides',
          slug: 'guides',
          items: [
            { label: '[lucide:play] Getting Started', slug: 'guides/getting-started' },
            { label: '[lucide:settings] Theme Settings', slug: 'guides/settings' },
            { label: '[lucide:palette] Colour Palettes', slug: 'guides/palettes' },
          ],
        },
        {
          // Group with slug + autogenerate: linked heading, items from directory
          label: '[lucide:blocks] Components',
          slug: 'components',
          autogenerate: { directory: 'components' },
          collapsed: true,
        },
        {
          label: '[lucide:github] Source',
          link: 'https://github.com/myerscode/starlight-theme-yeti',
          attrs: { target: '_blank', rel: 'noopener' },
        },
      ]),
      plugins: [
        starlightThemeYeti({
          // Swap or disable any of the 18 component overrides:
          // overrides: {
          //   Footer: './src/components/MyFooter.astro', // use your own component
          //   Hero: false,                               // fall back to Starlight's default
          // },
          // Use your own 404 artwork (or `false` to disable it):
          // notFoundImage: './src/assets/not-found.svg',
          // Colour palette: 'yeti' (default) | 'black' | 'blue' | 'green' | 'orange' | 'purple' | 'red' | 'yellow'
          palette: 'yeti',
          // Links shown in the header next to the title; external URLs open in a new tab
          headerLinks: [
            { label: '[lucide:book-open] Guides', href: '/guides/' },
            { label: '[lucide:blocks] Components', href: '/components/' },
            { label: '[lucide:package] npm', href: 'https://www.npmjs.com/package/@myerscode/starlight-theme-yeti' },
          ],
          // Footer actions: copy the page source, or open it in an AI assistant (needs `site`)
          pageActions: { copyMarkdown: true, openInChatGPT: true, openInClaude: true },
          // Changelog page from a Keep a Changelog file (a string is shorthand for `{ file }`).
          // Linked from the sidebar (see the 'Release Notes' entry above); `slug` and `label` are optional
          changelog: { file: '../CHANGELOG.md', showInFooter: true },
          // Licence page from a plain-text LICENSE or a Markdown file, appended to the sidebar
          license: { file: '../LICENSE', showInFooter: true },
          // Version badge beside the title: `true` reads the latest release from the changelog
          version: true,
        }),
      ],
    }),
  ],
});
