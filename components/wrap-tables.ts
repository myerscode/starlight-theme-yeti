/**
 * Wraps each rendered table in a focusable scroll container, so a table wider
 * than the content column scrolls inside it while narrow tables still fill the
 * column. Markup inside code blocks is escaped (`&lt;table`), so it is untouched.
 */
export function wrapTables(html: string): string {
  return html
    .replace(/<table(?=[\s>])/g, '<div class="yeti-table-scroll" tabindex="0"><table')
    .replace(/<\/table>/g, "</table></div>");
}
