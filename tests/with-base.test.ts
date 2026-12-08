import { test } from "node:test";
import assert from "node:assert/strict";
import { withBase } from "../components/with-base.ts";

test("withBase prefixes root-relative links with the base path", () => {
  assert.equal(withBase("/guides/", "/rupert/"), "/rupert/guides/");
  assert.equal(withBase("/", "/rupert"), "/rupert/");
});

test("withBase leaves links unchanged at the site root and for other link kinds", () => {
  assert.equal(withBase("/guides/", "/"), "/guides/");
  assert.equal(withBase("https://gerald.dev/", "/rupert/"), "https://gerald.dev/");
  assert.equal(withBase("//cdn.arthur.dev/x", "/rupert/"), "//cdn.arthur.dev/x");
  assert.equal(withBase("#top", "/rupert/"), "#top");
  assert.equal(withBase("guides/", "/rupert/"), "guides/");
});

test("withBase does not double a base that the link already includes", () => {
  assert.equal(withBase("/rupert/guides/", "/rupert/"), "/rupert/guides/");
  assert.equal(withBase("/rupert", "/rupert/"), "/rupert");
  assert.equal(withBase("/rupertino/", "/rupert/"), "/rupert/rupertino/");
});
