/**
 * Prefixes a root-relative href (`/guides/`) with Astro's `base`, so header links
 * written for the site root still work when the site is served from a subpath
 * (`/my-repo/guides/`). External URLs, anchors, relative paths and hrefs that
 * already start with the base are returned unchanged.
 */
export function withBase(href: string, base: string): string {
  const prefix = base.replace(/\/+$/, "");
  if (!prefix || !href.startsWith("/") || href.startsWith("//")) return href;
  if (href === prefix || href.startsWith(`${prefix}/`)) return href;
  return prefix + href;
}
