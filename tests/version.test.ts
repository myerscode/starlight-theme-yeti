import { test } from "node:test";
import assert from "node:assert/strict";
import { latestChangelogVersion, resolveVersion } from "../index.ts";

const changelog = `# Changelog

## [Unreleased]
### Added
- Gerald's toy box

## [1.4.0] - 2026-12-08
### Added
- Rupert's licence page

## [1.3.1] - 2026-12-01
`;

test("latestChangelogVersion skips Unreleased and drops the brackets and date", () => {
  assert.equal(latestChangelogVersion(changelog), "1.4.0");
  assert.equal(latestChangelogVersion("# Changelog\n\n## v0.5.2 - 2026-12-07\n"), "v0.5.2");
  assert.equal(latestChangelogVersion("## [Unreleased]\n- Arthur\n"), null);
});

const page = { file: "/repo/CHANGELOG.md", href: "/docs/changelog/" };
const read = () => changelog;

test("resolveVersion reads the changelog for true and links the badge to it", () => {
  assert.deepEqual(resolveVersion(true, page, read), { text: "v1.4.0", href: "/docs/changelog/" });
});

test("resolveVersion shows a given string as is, prefixing v only for a bare number", () => {
  assert.deepEqual(resolveVersion("2.0.0-rc.1", null, read), { text: "v2.0.0-rc.1", href: null });
  assert.deepEqual(resolveVersion("Beta", page, read), { text: "Beta", href: "/docs/changelog/" });
});

test("resolveVersion is off by default and when the changelog has no release", () => {
  assert.equal(resolveVersion(undefined, page, read), null);
  assert.equal(resolveVersion(false, page, read), null);
  assert.equal(resolveVersion(true, null, read), null);
  assert.equal(resolveVersion(true, page, () => "## [Unreleased]\n"), null);
});
