# PaletteForge Devpost Submission

## Elevator pitch

PaletteForge is an offline color-science studio that turns any seed phrase into deterministic generative poster art while proving the palette's accessibility. It unifies OKLCH harmony generation, WCAG contrast evidence, color-vision simulation, and production-ready token exports in one static page.

## Links

- Live Demo: https://aariv.xyz/paletteforge/
- Repository: https://github.com/draarivpatel-ui/paletteforge

## 60-second judge demo script

- 0-10 seconds: Open the live demo and click **Run 30s Judge Demo** above the poster. The page loads the deterministic `orbital orchard` OKLCH seed itself, repaints the poster, and immediately raises the live proof verdict card.
- 10-20 seconds: Read the verdict card while the guided sequence steps through protanopia, deuteranopia, tritanopia, and full color: three Machado simulations, the WCAG AA unordered-pair audit, the tightest color-difference pair, and the SHA-256 tamper result are all visible without scrolling.
- 20-30 seconds: Point to the poster, museum-style placard, palette swatches, and hue wheel as the final guided step restores full color and announces completion at 30 seconds.
- 30-40 seconds: Click **Export SVG** and **Proof report JSON**. The SVG is deterministic for the same state; the proof report recomputes AA, AAA, large-text, and non-text ratios under full vision and all three simulations.
- 40-50 seconds: Scroll to **Audited export** and click **Verify and tamper demo**. The page independently confirms the same digest discipline shown in the top verdict card: the original verifies live and a copy with one flipped field is rejected.
- 50-60 seconds: Click **Run self-tests** in the footer. The **Self-tests** panel lists deterministic browser checks. Finish with **Copy share link** to show that the exact poster state is portable.

## Inspiration

Color tools usually treat generation, accessibility, and handoff as separate jobs. A palette can look striking yet fail contrast, shift hue when clipped into sRGB, or become impossible to reproduce after sharing. PaletteForge was inspired by the idea of a small print studio where every aesthetic decision also carries measurements and proof.

## What it does

PaletteForge converts exactly between sRGB, linear sRGB, Oklab, and OKLCH; clips out-of-gamut color at constant hue and lightness; generates six geometric harmonies; and renders four seeded poster modes: flow ribbons, wallpaper symmetry, bauhaus grid, and moire superformula. It simulates protanopia, deuteranopia, and tritanopia, calculates an N x N WCAG contrast matrix, extracts palettes from images, and exports SVG, PNG, CSS custom properties, Tailwind colors, Figma-ready tokens, and digest-stamped audit briefs.

## How we built it

The project is a zero-dependency static site written with native ES modules. Color conversion follows the published OKLCH matrices, gamut mapping bisects chroma while holding lightness and hue fixed, and deterministic posters use FNV-1a plus mulberry32. Median-cut extraction, WCAG mathematics, CVD simulation, URL state encoding, SHA-256 audit sealing, and every exporter run locally in the browser. The same pure modules are exercised by the Node test suite.

## Challenges

The hardest problem was numerical honesty. WCAG pass decisions must use unrounded ratios, gamut clipping must preserve perceived hue, and seeded artwork must remain byte-identical across SVG exports. Image extraction, malformed OKLCH input, keyboard radio-group behavior, and hostile URL hash state all needed fail-closed handling without weakening the visual design.

## Accomplishments

- One static offline page combines color science, generative art, accessibility evidence, and design-token handoff.
- Four composition modes, six harmony modes, three color-vision simulations, and image extraction share the same measured palette model.
- The README reports 721 passing checks with zero failures, covering color conversion, WCAG golden values, determinism, malformed input, exports, and static hygiene.
- The audit lab seals JSON, CSV, Markdown, and the on-page fingerprint with the same SHA-256 digest and demonstrates tamper detection.
- The runtime ships no external network dependency and keeps the complete poster state in a shareable URL hash.

## What we learned

Small rounding decisions can change accessibility outcomes, so display formatting and compliance logic must remain separate. We also learned that generative art becomes more useful when its randomness is constrained by a reproducible seed, a measured palette, and exportable evidence rather than treated as a one-off visual.

## What's next

Next steps are richer art direction for the composers, more print-oriented size and margin controls, additional palette extraction constraints, and deeper importer or exporter integrations for design tools. A future proof report could add APCA experiments beside the WCAG 2.1 evidence without replacing the required contrast matrix.

## AI assistance disclosure

AI pair-programming tools assisted with implementation drafting, code review, regression-test design, and documentation editing. The author directed the architecture, reviewed the changes, and retained responsibility for the final artifact and its verification.

## Local verification

Run the exact verified test command from the repository root:

```sh
npm test
```

`package.json` maps that command to `node --test`. No package installation or build step is required.
