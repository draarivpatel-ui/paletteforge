// Social preview card: index.html must name the first-party preview image by
// absolute URL for every card type that reads one, and that URL must resolve to
// the committed 1200 x 630 PNG in the published tree.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const IMAGE = 'https://aariv.xyz/paletteforge/docs/og-preview.png';
const FILE = join(ROOT, 'docs', 'og-preview.png');

function metaContent(html, key) {
  for (const tag of html.matchAll(/<meta\s[^>]*>/gi)) {
    const attrs = Object.fromEntries(
      [...tag[0].matchAll(/([a-z:-]+)="([^"]*)"/gi)].map((m) => [m[1].toLowerCase(), m[2]])
    );
    if (attrs.property === key || attrs.name === key) return attrs.content;
  }
  return undefined;
}

test('index.html points og:image and twitter:image at the absolute first-party preview', () => {
  const html = readFileSync(join(ROOT, 'index.html'), 'utf8');
  assert.equal(metaContent(html, 'og:image'), IMAGE);
  assert.equal(metaContent(html, 'twitter:image'), IMAGE);
  assert.equal(metaContent(html, 'twitter:card'), 'summary_large_image');
  assert.equal(metaContent(html, 'og:image:width'), '1200');
  assert.equal(metaContent(html, 'og:image:height'), '630');
  // Pages publishes the repository root, so the URL path must be the committed file path.
  assert.equal(new URL(IMAGE).pathname, '/paletteforge/docs/og-preview.png');
  assert.equal(new URL(IMAGE).pathname.slice('/paletteforge'.length), '/docs/og-preview.png');
});

test('docs/og-preview.png is a committed 1200 x 630 PNG', () => {
  assert.ok(statSync(FILE).size > 1000, 'preview image is present and not a stub');
  const png = readFileSync(FILE);
  assert.deepEqual([...png.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10], 'png signature');
  assert.equal(png.toString('ascii', 12, 16), 'IHDR', 'first chunk is IHDR');
  assert.equal(png.readUInt32BE(16), 1200, 'width');
  assert.equal(png.readUInt32BE(20), 630, 'height');
  assert.equal(png.toString('ascii', png.length - 8, png.length - 4), 'IEND', 'png is complete');
});
