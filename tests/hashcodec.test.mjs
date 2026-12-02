// URL hash codec: symmetry, validation, tamper resilience.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { extractPaletteFromPixels } from '../src/color-science.mjs';
import {
  encodeState,
  decodeState,
  sanitizeSeed,
  CVD_VALUES,
} from '../src/generative.mjs';

const DEF = { seed: 'default', mode: 'flow', harmony: 'triadic', symmetry: 'p4m', cvd: 'none', theme: 'light' };

test('hash codec round-trips', async (t) => {
  const cases = [
    { seed: 'night studio', mode: 'moire', harmony: 'tetradic', symmetry: 'p6m', cvd: 'deuteranopia', theme: 'dark' },
    { seed: 'a', mode: 'bauhaus', harmony: 'analogous', symmetry: 'p2', cvd: 'tritanopia', theme: 'light' },
    { seed: 'with spaces & symbols!', mode: 'flow', harmony: 'complementary', symmetry: 'p4m', cvd: 'none', theme: 'light' },
    { seed: 'seed', mode: 'wallpaper', harmony: 'monochromatic', symmetry: 'p2', cvd: 'protanopia', theme: 'dark' },
  ];
  for (const [i, st] of cases.entries()) {
    await t.test(`case ${i}`, () => {
      const rt = decodeState(encodeState(st), DEF);
      assert.equal(rt.seed, sanitizeSeed(st.seed));
      assert.equal(rt.mode, st.mode);
      assert.equal(rt.harmony, st.harmony);
      assert.equal(rt.symmetry, st.symmetry);
      assert.equal(rt.cvd, st.cvd);
      assert.equal(rt.theme, st.theme);
    });
  }
});

test('hash codec resilience', async (t) => {
  await t.test('empty hash returns defaults', () => {
    assert.deepEqual(decodeState('#', DEF), DEF);
    assert.deepEqual(decodeState('', DEF), DEF);
  });
  await t.test('missing hash without # works', () => {
    const s = decodeState('mode=moire&seed=x', DEF);
    assert.equal(s.mode, 'moire');
    assert.equal(s.seed, 'x');
  });
  await t.test('bogus mode falls back', () => {
    const s = decodeState('#mode=hax', DEF);
    assert.equal(s.mode, 'flow');
  });
  await t.test('bogus cvd becomes none', () => {
    const s = decodeState('#cvd=zzz', DEF);
    assert.equal(s.cvd, 'none');
  });
  await t.test('bogus theme becomes light', () => {
    const s = decodeState('#theme=rainbow', DEF);
    assert.equal(s.theme, 'light');
  });
  await t.test('bogus symmetry falls back', () => {
    const s = decodeState('#symmetry=p9x', DEF);
    assert.equal(s.symmetry, 'p4m');
  });
  await t.test('injected script seed stays inert text', () => {
    const s = decodeState('#seed=' + encodeURIComponent('<script>alert(1)</script>'), DEF);
    assert.equal(s.seed, '<script>alert(1)</script>');
  });
  await t.test('control chars are stripped from seeds', () => {
    const s = decodeState('#seed=a%00b%0Dc', DEF);
    assert.equal(s.seed, 'abc');
  });
  await t.test('seeds cap at 64 chars', () => {
    const s = decodeState('#seed=' + 'x'.repeat(200), DEF);
    assert.equal(s.seed.length, 64);
  });
  await t.test('empty seed param keeps default', () => {
    const s = decodeState('#seed=', DEF);
    assert.equal(s.seed, 'default');
  });
  await t.test('non-string hash returns null', () => {
    assert.equal(decodeState(null, DEF), null);
    assert.equal(decodeState(undefined, DEF), null);
    assert.equal(decodeState(42, DEF), null);
  });
  await t.test('harmony accepts only lowercase word chars', () => {
    assert.equal(decodeState('#harmony=TRIADIC', DEF).harmony, 'triadic');
    assert.equal(decodeState('#harmony=split-complementary', DEF).harmony, 'split-complementary');
    const s = decodeState('#harmony=' + encodeURIComponent('<img>'), DEF);
    assert.equal(s.harmony, 'triadic');
  });
});

test('encodeState output shape', async (t) => {
  await t.test('hash starts with # and carries seed', () => {
    const h = encodeState({ ...DEF, seed: 'night' });
    assert.ok(h.startsWith('#'));
    assert.ok(h.includes('seed=night'));
  });
  await t.test('default-ish fields are omitted', () => {
    const h = encodeState({ seed: 'x', mode: 'bogus', cvd: 'none', theme: 'light' });
    assert.ok(!h.includes('mode='));
    assert.ok(!h.includes('cvd='));
    assert.ok(!h.includes('theme='));
  });
  await t.test('cvd values list is closed', () => {
    assert.deepEqual(CVD_VALUES, ['none', 'protanopia', 'deuteranopia', 'tritanopia']);
  });
  await t.test('sanitizeSeed handles nullish input', () => {
    assert.equal(sanitizeSeed(null), '');
    assert.equal(sanitizeSeed(undefined), '');
    assert.equal(sanitizeSeed('  kept  '), '  kept  ');
  });
});


test('batch4 seed cap counts code points and never splits emoji', () => {
  const seed = 'x'.repeat(63) + '\u{1f600}' + 'tail';
  const clean = sanitizeSeed(seed);
  assert.equal(Array.from(clean).length, 64);
  assert.ok(clean.endsWith('\u{1f600}') || !clean.includes('\u{1f600}'));
  assert.equal(clean.includes('\uFFFD'), false);
  const rt = decodeState(encodeState({ ...DEF, seed }), DEF);
  assert.equal(rt.seed, clean);
});

const EXTRACTED_DEFAULTS = { ...DEF, base: '#c8451f', customPalette: null };
const EXTRACTED_HEXES = ['#112233', '#445566', '#778899', '#aabbcc', '#ddeeff'];

test('extracted share round-trips the complete studio state', () => {
  const state = {
    ...EXTRACTED_DEFAULTS,
    seed: 'extracted study & light',
    mode: 'wallpaper',
    harmony: 'tetradic',
    symmetry: 'p6m',
    cvd: 'deuteranopia',
    theme: 'dark',
    customPalette: EXTRACTED_HEXES,
  };
  const hash = encodeState(state);
  assert.deepEqual(decodeState(hash, EXTRACTED_DEFAULTS), state);
  assert.equal(encodeState(decodeState(hash, EXTRACTED_DEFAULTS)), hash);
});

test('actual pixel extraction survives share restoration', () => {
  const rgba = new Uint8ClampedArray([
    17, 34, 51, 255, 68, 85, 102, 255, 119, 136, 153, 255,
    170, 187, 204, 255, 221, 238, 255, 255,
  ]);
  const customPalette = extractPaletteFromPixels(rgba, 5, 1, 5).map((swatch) => swatch.hex);
  assert.deepEqual(customPalette, EXTRACTED_HEXES);
  const hash = encodeState({ ...EXTRACTED_DEFAULTS, customPalette });
  assert.deepEqual(decodeState(hash, EXTRACTED_DEFAULTS).customPalette, EXTRACTED_HEXES);
});

test('extracted shares preserve one to five swatches including repeated colors', () => {
  for (let count = 1; count <= 5; count++) {
    const customPalette = ['#ddeeff', '#112233', '#112233', '#778899', '#445566'].slice(0, count);
    const hash = encodeState({ ...EXTRACTED_DEFAULTS, customPalette });
    assert.deepEqual(decodeState(hash, EXTRACTED_DEFAULTS).customPalette, customPalette);
  }
});

test('custom share swatches normalize accepted hex spellings', () => {
  const customPalette = ['#ABC', '#AABBCC', '#112233ff'];
  const want = ['#aabbcc', '#aabbcc', '#112233'];
  const hash = encodeState({ ...EXTRACTED_DEFAULTS, customPalette });
  assert.deepEqual(decodeState(hash, EXTRACTED_DEFAULTS).customPalette, want);
  const params = new URLSearchParams({ customPalette: customPalette.join(',') });
  assert.deepEqual(decodeState('#' + params, EXTRACTED_DEFAULTS).customPalette, want);
});

test('invalid custom palettes are not serialized', () => {
  const cases = [
    null, [], {}, '#112233', EXTRACTED_HEXES.concat('#ffffff'),
    ['#112233', 'not-a-color'], ['#112233', null], [112233],
    ['#112233', '<img src=x onerror=alert(1)>'],
    Array(3),
  ];
  for (const customPalette of cases) {
    const hash = encodeState({ ...EXTRACTED_DEFAULTS, customPalette });
    assert.equal(new URLSearchParams(hash.slice(1)).has('customPalette'), false);
    assert.equal(decodeState(hash, EXTRACTED_DEFAULTS).customPalette, null);
  }
});

test('malformed custom share payloads fall back without partially restoring colors', () => {
  for (const payload of ['', '#112233,', '#112233,bogus', '[]',
    '#112233,<script>alert(1)</script>', EXTRACTED_HEXES.concat('#ffffff').join(',')]) {
    const params = new URLSearchParams({ customPalette: payload, harmony: 'analogous' });
    const restored = decodeState('#' + params, EXTRACTED_DEFAULTS);
    assert.equal(restored.customPalette, null);
    assert.equal(restored.harmony, 'analogous');
  }
});

test('ordinary and legacy links clear previously extracted studio state', () => {
  for (const hash of ['', '#', '#seed=legacy&harmony=analogous', encodeState(EXTRACTED_DEFAULTS)]) {
    const state = { ...EXTRACTED_DEFAULTS, customPalette: EXTRACTED_HEXES };
    Object.assign(state, decodeState(hash, EXTRACTED_DEFAULTS));
    assert.equal(state.customPalette, null);
    assert.equal(new URLSearchParams(encodeState(state).slice(1)).has('customPalette'), false);
  }
});
