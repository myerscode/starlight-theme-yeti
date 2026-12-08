import { test } from "node:test";
import assert from "node:assert/strict";
import { wrapTables } from "../components/wrap-tables.ts";

test("wrapTables puts each table in a focusable scroll container", () => {
  assert.equal(
    wrapTables('<p>Rupert</p><table class="x"><tr><td>Gerald</td></tr></table><table><tr><td>Arthur</td></tr></table>'),
    '<p>Rupert</p><div class="yeti-table-scroll" tabindex="0"><table class="x"><tr><td>Gerald</td></tr></table></div>' +
      '<div class="yeti-table-scroll" tabindex="0"><table><tr><td>Arthur</td></tr></table></div>',
  );
});

test("wrapTables leaves escaped markup in code blocks and look-alike tags alone", () => {
  const html = "<pre><code>&lt;table&gt;Rupert&lt;/table&gt;</code></pre><tablet>Gerald</tablet>";
  assert.equal(wrapTables(html), html);
});
