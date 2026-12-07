import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { licenseModule, resolvePage, wirePageLink } from "../index.ts";

const license = { slug: "license", label: "[lucide:scale] License" };

test("wirePageLink appends the page when no sidebar entry points at it", () => {
  const sidebar = [{ label: "Rupert", link: "/rupert/" }];
  assert.deepEqual(wirePageLink(sidebar, license), [
    { label: "Rupert", link: "/rupert/" },
    { label: "[lucide:scale] License", link: "/license/" },
  ]);
});

test("wirePageLink rewires a nested slug entry in place, keeping its label", () => {
  const sidebar = [{ label: "Gerald", items: [{ label: "Legal", slug: "license" }] }, { label: "Arthur", link: "/arthur/" }];
  assert.deepEqual(wirePageLink(sidebar, license), [
    { label: "Gerald", items: [{ label: "Legal", link: "/license/" }] },
    { label: "Arthur", link: "/arthur/" },
  ]);
});

test("wirePageLink keeps an earlier page's entry when wiring the next one", () => {
  const changelog = { slug: "changelog", label: "Changelog" };
  const sidebar = wirePageLink(wirePageLink([{ label: "Notes", link: "/changelog/" }], changelog), license);
  assert.deepEqual(sidebar, [
    { label: "Notes", link: "/changelog/" },
    { label: "[lucide:scale] License", link: "/license/" },
  ]);
});

const root = pathToFileURL(mkdtempSync(join(tmpdir(), "yeti-")) + "/");
writeFileSync(new URL("LICENSE", root), "MIT License\n\nCopyright Rupert\n");

test("resolvePage applies defaults, the base path and shorthand strings", () => {
  const page = resolvePage("License", "./LICENSE", license, root, "/docs/", false);
  assert.equal(page?.slug, "license");
  assert.equal(page?.label, "[lucide:scale] License");
  assert.equal(page?.href, "/docs/license/");
  assert.equal(page?.showInFooter, false);
  assert.equal(page?.inSidebar, false);
});

test("resolvePage returns null when disabled", () => {
  assert.equal(resolvePage("License", false, license, root, "/", true), null);
  assert.equal(resolvePage("License", undefined, license, root, "/", true), null);
});

test("resolvePage rejects a missing file and an invalid slug", () => {
  assert.throws(() => resolvePage("License", "./COPYING", license, root, "/", true), /License file "\.\/COPYING" not found/);
  assert.throws(
    () => resolvePage("License", { file: "./LICENSE", slug: "Gerald Licence" }, license, root, "/", true),
    /Invalid license slug "Gerald Licence"/,
  );
});

test("licenseModule renders Markdown as Markdown and anything else as raw text", () => {
  assert.match(licenseModule("/repo/LICENSE.md"), /export \{ compiledContent, getHeadings \} from "\/repo\/LICENSE\.md"/);
  assert.match(licenseModule("/repo/LICENSE"), /export \{ default as text \} from "\/repo\/LICENSE\?raw"/);
  assert.match(licenseModule("/repo/LICENSE.txt"), /export const compiledContent = null/);
});
