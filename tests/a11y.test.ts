import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";

const dirs = ["components", "routes"];
const files = dirs.flatMap((dir) =>
  readdirSync(new URL(`../${dir}/`, import.meta.url))
    .filter((f) => f.endsWith(".astro"))
    .map((f) => `${dir}/${f}`),
);

test("decorative icons are hidden from screen readers", () => {
  const offenders = files.flatMap((file) => {
    const source = readFileSync(new URL(`../${file}`, import.meta.url), "utf8");
    // Every inline <svg> and astro-icon <Icon> sits beside a text label or inside a
    // labelled control, so it must be aria-hidden or carry its own accessible name
    return [...source.matchAll(/<(svg|Icon)\b[^>]*>/g)]
      .filter(([tag]) => !/aria-hidden="true"|aria-label=|role="img"/.test(tag))
      .map(([tag]) => `${file}: ${tag.slice(0, 60)}`);
  });
  assert.deepEqual(offenders, []);
});
