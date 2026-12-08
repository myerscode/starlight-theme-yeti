import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import type { StarlightPlugin } from "@astrojs/starlight/types";

const palettes = ["yeti", "black", "blue", "green", "orange", "purple", "red", "yellow"] as const;

export type YetiPalette = (typeof palettes)[number];

/** A theme-rendered page (changelog, licence). A string is shorthand for `{ file }`; `false` disables it. */
export type PageOption =
  | false
  | string
  | {
      /** Path to the source file, relative to the project root, e.g. `./CHANGELOG.md`. */
      file: string;
      /** Route slug, e.g. `changelog` serves the page at `/changelog/`. */
      slug?: string;
      /** Sidebar label; `[icon-set:name]` icons work. */
      label?: string;
      /** Also link to the page from the footer. Defaults to `false`. */
      showInFooter?: boolean;
    };

export interface YetiThemeConfig {
  /** Override specific components. Pass `false` to disable an override. */
  overrides?: Partial<Record<string, string | false>>;
  /**
   * Image for the built-in 404 page. Pass a path relative to your project
   * root (e.g. `./src/assets/not-found.svg`) to use your own image, or
   * `false` to disable it. Defaults to the theme's artwork.
   */
  notFoundImage?: string | false;
  /**
   * Colour palette preset. `yeti` (default, monochrome silver) or `black`,
   * `blue`, `green`, `orange`, `purple`, `red` or `yellow`. Sets
   * Starlight's `--sl-color-*` tokens for both light and dark mode.
   */
  palette?: YetiPalette;
  /**
   * Links shown in the header between the site title and search. Labels
   * accept the sidebar's `[icon-set:name] Text` syntax. External URLs open
   * in a new tab.
   */
  headerLinks?: { label: string; href: string }[];
  /**
   * Actions shown in the page footer next to the edit link. `copyMarkdown`
   * copies the page source to the clipboard; the AI actions open the page in
   * ChatGPT or Claude and need Astro's `site` option for an absolute URL.
   */
  pageActions?: { copyMarkdown?: boolean; openInChatGPT?: boolean; openInClaude?: boolean };
  /**
   * Render a Markdown changelog in the Keep a Changelog format as a styled
   * page, linked from the end of the sidebar. Defaults: slug `changelog`,
   * label `[lucide:history] Changelog`. `false` (the default) disables it.
   */
  changelog?: PageOption;
  /**
   * Render the project's licence (a plain-text `LICENSE` or a Markdown file)
   * as a page, linked from the end of the sidebar. Defaults: slug `license`,
   * label `[lucide:scale] License`. `false` (the default) disables it.
   */
  license?: PageOption;
  /**
   * Version badge next to the site title, linking to the changelog page when
   * there is one. A string is shown as given (e.g. `'1.4.0'`); `true` reads the
   * latest release from the `changelog` file. `false` (the default) hides it.
   */
  version?: boolean | string;
}

export interface PageConfig {
  file: string;
  slug: string;
  label: string;
  showInFooter: boolean;
  href: string;
  /** Whether the link was wired into the sidebar config (vs. rendered by the Sidebar component). */
  inSidebar: boolean;
}

const PKG = "@myerscode/starlight-theme-yeti";

/**
 * Wires a theme page (changelog, licence) into a user-defined sidebar. The
 * page is an injected route rather than a content entry, so an entry pointing
 * at it with `slug` would fail Starlight's validation; rewrite any such entry
 * (or a matching `link`) in place so the user's position and label are
 * respected. When no entry exists, append the link at the end.
 */
export function wirePageLink(sidebar: any[], page: Pick<PageConfig, "slug" | "label">): any[] {
  const link = `/${page.slug}/`;
  const normalise = (path: string) => path.replace(/^\/+|\/+$/g, "");
  const isPage = (entry: any) =>
    entry?.slug === page.slug ||
    (typeof entry?.link === "string" && normalise(entry.link) === page.slug);

  let found = false;
  const rewire = (entries: any[]): any[] =>
    entries.map((entry) => {
      if (isPage(entry)) {
        found = true;
        const { slug: _slug, link: _link, ...rest } = entry;
        return { ...rest, label: entry.label ?? page.label, link };
      }
      if (Array.isArray(entry?.items)) return { ...entry, items: rewire(entry.items) };
      return entry;
    });

  const entries = rewire(sidebar);
  return found ? entries : [...entries, { label: page.label, link }];
}

/**
 * Resolves a page option into its config, or `null` when disabled. `name`
 * ("Changelog", "License") is used in error messages.
 */
export function resolvePage(
  name: string,
  option: PageOption | undefined,
  defaults: { slug: string; label: string },
  root: URL,
  base: string,
  sidebarIsArray: boolean,
): PageConfig | null {
  if (!option) return null;
  const opts = typeof option === "string" ? { file: option } : option;
  const file = fileURLToPath(new URL(opts.file, root));
  if (!existsSync(file)) {
    throw new Error(`[${PKG}] ${name} file "${opts.file}" not found (resolved to ${file}).`);
  }
  const slug = opts.slug ?? defaults.slug;
  if (!/^[a-z0-9-]+(\/[a-z0-9-]+)*$/.test(slug)) {
    throw new Error(
      `[${PKG}] Invalid ${name.toLowerCase()} slug "${slug}". Use lowercase letters, digits and hyphens, with "/" between segments.`,
    );
  }
  return {
    file,
    slug,
    label: opts.label ?? defaults.label,
    showInFooter: opts.showInFooter ?? false,
    href: `${base.replace(/\/$/, "")}/${slug}/`,
    // A user-defined sidebar can carry the link (so it also takes part in
    // prev/next pagination). Starlight's auto-generated sidebar has no config
    // array to extend, so the Sidebar component renders the link itself then.
    inSidebar: sidebarIsArray,
  };
}

/**
 * The first released version in a Keep a Changelog file: the first `## ` heading
 * that is not `Unreleased`, without brackets or its date (`## [1.2.0] - …` → `1.2.0`).
 */
export function latestChangelogVersion(markdown: string): string | null {
  for (const [, heading] of markdown.matchAll(/^##\s+(.+)$/gm)) {
    const version = heading.replace(/\s+-\s+.*$/, "").replace(/^\[([^\]]+)\].*$/, "$1").trim();
    if (version && !/^unreleased$/i.test(version)) return version;
  }
  return null;
}

/**
 * Resolves the `version` option into the badge text, exactly as written (CalVer
 * `2026.1.0` and SemVer `v1.2.0` tags both stay as tagged), and its link, or `null`
 * when the badge is off or no version is found.
 */
export function resolveVersion(
  option: YetiThemeConfig["version"],
  changelog: Pick<PageConfig, "file" | "href"> | null,
  readFile: (file: string) => string,
): { text: string; href: string | null } | null {
  if (!option) return null;
  const raw = option === true ? changelog && latestChangelogVersion(readFile(changelog.file)) : option;
  if (!raw) return null;
  return { text: raw, href: changelog?.href ?? null };
}

/**
 * Source of the licence virtual module. Markdown is rendered as Markdown;
 * anything else (a plain `LICENSE`) is exported as raw text. Both variants
 * export the same names, since ESM fails on a missing named import.
 */
export function licenseModule(file: string): string {
  return /\.(md|markdown)$/i.test(file)
    ? `export { compiledContent, getHeadings } from ${JSON.stringify(file)};\nexport const text = null;`
    : `export { default as text } from ${JSON.stringify(`${file}?raw`)};\nexport const compiledContent = null;\nexport const getHeadings = () => [];`;
}

const defaultComponents: Record<string, string> = {
  SkipLink: `${PKG}/components/SkipLink.astro`,
  PageFrame: `${PKG}/components/PageFrame.astro`,
  TwoColumnContent: `${PKG}/components/TwoColumnContent.astro`,
  Header: `${PKG}/components/Header.astro`,
  Sidebar: `${PKG}/components/Sidebar.astro`,
  SidebarSublist: `${PKG}/components/SidebarSublist.astro`,
  PageSidebar: `${PKG}/components/PageSidebar.astro`,
  Banner: `${PKG}/components/Banner.astro`,
  ContentPanel: `${PKG}/components/ContentPanel.astro`,
  PageTitle: `${PKG}/components/PageTitle.astro`,
  Hero: `${PKG}/components/Hero.astro`,
  MarkdownContent: `${PKG}/components/MarkdownContent.astro`,
  Footer: `${PKG}/components/Footer.astro`,
  LastUpdated: `${PKG}/components/LastUpdated.astro`,
  EditLink: `${PKG}/components/EditLink.astro`,
  Pagination: `${PKG}/components/Pagination.astro`,
  ThemeSelect: `${PKG}/components/ThemeSelect.astro`,
  TableOfContents: `${PKG}/components/TableOfContents.astro`,
};

/**
 * Exposes plugin options to components at render time via virtual modules.
 * `notFoundImage` resolves to a bundled asset URL (or `false` when disabled).
 * `changelog` and `license` are `null` or `{ slug, label, showInFooter, href }`;
 * when set, a second module per page re-exports the user's file for its route.
 */
function vitePluginYetiConfig(
  notFoundImage: YetiThemeConfig["notFoundImage"],
  changelog: PageConfig | null,
  license: PageConfig | null,
  version: ReturnType<typeof resolveVersion>,
  headerLinks: YetiThemeConfig["headerLinks"],
  pageActions: YetiThemeConfig["pageActions"],
) {
  let source: string;
  if (notFoundImage === false) {
    source = "export const notFoundImage = false;";
  } else {
    const specifier =
      typeof notFoundImage === "string"
        ? // User path, resolved from the project root
          "/" + notFoundImage.replace(/^\.?\//, "")
        : // Theme default artwork
          `${PKG}/assets/404.svg`;
    source = `import art from ${JSON.stringify(`${specifier}?url`)};\nexport const notFoundImage = art;`;
  }
  const publicPage = (page: PageConfig | null) =>
    page && {
      slug: page.slug,
      label: page.label,
      showInFooter: page.showInFooter,
      href: page.href,
      inSidebar: page.inSidebar,
    };
  source += `\nexport const changelog = ${JSON.stringify(publicPage(changelog))};`;
  source += `\nexport const license = ${JSON.stringify(publicPage(license))};`;
  source += `\nexport const version = ${JSON.stringify(version)};`;
  source += `\nexport const headerLinks = ${JSON.stringify(headerLinks ?? [])};`;
  source += `\nexport const pageActions = ${JSON.stringify(pageActions ?? {})};`;

  const modules: Record<string, string> = { "virtual:starlight-theme-yeti/config": source };
  if (changelog) modules["virtual:starlight-theme-yeti/changelog"] = `export * from ${JSON.stringify(changelog.file)};`;
  if (license) modules["virtual:starlight-theme-yeti/license"] = licenseModule(license.file);

  return {
    name: "vite-plugin-starlight-theme-yeti-config",
    resolveId(id: string) {
      if (id in modules) return `\0${id}`;
    },
    load(id: string) {
      if (id.startsWith("\0")) return modules[id.slice(1)];
    },
  };
}

export default function starlightThemeYeti(config?: YetiThemeConfig): StarlightPlugin {
  return {
    name: "@myerscode/starlight-theme-yeti",
    hooks: {
      "config:setup"({ config: starlightConfig, updateConfig, addIntegration, astroConfig, logger }) {
        const sidebarIsArray = Array.isArray(starlightConfig.sidebar);
        const changelog = resolvePage(
          "Changelog",
          config?.changelog,
          { slug: "changelog", label: "[lucide:history] Changelog" },
          astroConfig.root,
          astroConfig.base,
          sidebarIsArray,
        );
        const license = resolvePage(
          "License",
          config?.license,
          { slug: "license", label: "[lucide:scale] License" },
          astroConfig.root,
          astroConfig.base,
          sidebarIsArray,
        );
        if (changelog && license && changelog.slug === license.slug) {
          throw new Error(`[${PKG}] The changelog and license pages cannot share the slug "${license.slug}".`);
        }
        const pages = { changelog, license };
        const version = resolveVersion(config?.version, changelog, (file) => readFileSync(file, "utf8"));
        if (config?.version === true && !version) {
          logger.warn(
            "version: true reads the latest release from the changelog, but no changelog is set or it has no released version, so no badge is shown.",
          );
        }

        addIntegration({
          name: "starlight-theme-yeti-config",
          hooks: {
            "astro:config:setup"({ updateConfig: updateAstroConfig, injectRoute }) {
              updateAstroConfig({
                vite: {
                  plugins: [
                    vitePluginYetiConfig(config?.notFoundImage, changelog, license, version, config?.headerLinks, config?.pageActions),
                  ],
                },
              });
              if (changelog) {
                injectRoute({
                  pattern: `/${changelog.slug}`,
                  entrypoint: `${PKG}/routes/Changelog.astro`,
                });
              }
              if (license) {
                injectRoute({
                  pattern: `/${license.slug}`,
                  entrypoint: `${PKG}/routes/License.astro`,
                });
              }
            },
          },
        });

        // Expressive-Code — apply theme's syntax themes + chrome tokens, but
        // respect `expressiveCode: false` and merge on top of user config so
        // any override wins.
        const userEc =
          !starlightConfig.expressiveCode || starlightConfig.expressiveCode === true
            ? {}
            : starlightConfig.expressiveCode;

        const expressiveCode =
          starlightConfig.expressiveCode === false
            ? false
            : {
                themes: ["github-light-default", "github-dark-default"],
                ...userEc,
                styleOverrides: {
                  borderColor: "var(--sl-color-gray-5)",
                  borderRadius: "0.5rem",
                  ...userEc.styleOverrides,
                  frames: {
                    editorTabBarBorderBottomColor: "var(--sl-color-gray-5)",
                    editorActiveTabIndicatorTopColor: "unset",
                    editorActiveTabIndicatorBottomColor: "var(--sl-color-text-accent)",
                    frameBoxShadowCssValue: "unset",
                    ...userEc.styleOverrides?.frames,
                  },
                  textMarkers: {
                    backgroundOpacity: "40%",
                    ...userEc.styleOverrides?.textMarkers,
                  },
                },
              };

        // Build component overrides — respect user overrides
        const userOverrides = config?.overrides || {};
        const components: Record<string, string> = {};

        for (const [name, path] of Object.entries(defaultComponents)) {
          if (userOverrides[name] === false) continue;
          components[name] = (userOverrides[name] as string) || path;
        }

        const palette = config?.palette ?? "yeti";
        if (!(palettes as readonly string[]).includes(palette)) {
          throw new Error(
            `[${PKG}] Unknown palette "${palette}". Valid palettes: ${palettes.join(", ")}.`,
          );
        }

        // Theme CSS: virtual module for Tailwind config + theme styles.
        // Only the selected palette is loaded, before the user's customCss
        // so their own overrides still win.
        const customCss = [
          `${PKG}/styles/global.css`,
          `${PKG}/styles/theme.css`,
          `${PKG}/styles/palettes/${palette}.css`,
          ...(starlightConfig.customCss || []),
        ];

        let sidebar: any[] | undefined;
        for (const [name, page] of Object.entries(pages)) {
          if (!page) continue;
          if (page.inSidebar) {
            sidebar = wirePageLink(sidebar ?? (starlightConfig.sidebar as any[]), page);
          } else if (userOverrides.Sidebar !== undefined) {
            logger.warn(
              `${name}: the sidebar is auto-generated and the theme's Sidebar component is overridden, so no navigation link was added. Define \`sidebar\` in your Starlight config or set \`${name}.showInFooter\`.`,
            );
          }
        }

        updateConfig({
          customCss,
          components: {
            ...components,
            ...(starlightConfig.components || {}),
          },
          expressiveCode,
          ...(sidebar && { sidebar }),
        });
      },
    },
  };
}
