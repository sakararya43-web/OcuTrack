# OcuTrack Reference Design Audit — GoShuin (`aestudio.studio/goshuin/en`)

**Reference Target:** `https://aestudio.studio/goshuin/en#create-en` (14-page editorial folio experience)  
**Viewports Inspected:** `1440×900` (Desktop), `390×844` (Mobile), plus CSS media-query inspection (`360px`, `380px`, `600px`, `700px`, `1000px`, `1050px`, `1100px`, `1500px`, `1600px`, `1800px`).

---

## 1. Overall Visual Language & Composition

GoShuin rejects typical SaaS landing grids in favor of a **restrained editorial folio / book-spread** aesthetic:
- **Framing & Surface Hierarchy:** The viewport rests on a quiet outer desk tone (`#E7E5DF`), framing crisp paper leaves (`#FDFCF9` / `#F9F7F2` / `#F8F6EF`) separated by hairline rules (`1px solid #E5E1D8` / `#D6D1C5`).
- **Editorial Pacing & Contrast Shifts:** Rather than alternating generic gradient cards, the site creates dramatic visual rhythm by switching entire spreads between **quiet paper leaves** (`#F9F7F2` with `#292824` graphite ink) and **deep forest architectural spreads** (`#2D4338` / `#243F35` with warm cream `#F8F1DD` ink and muted sage/coral accents).
- **Zero-Card Restraint:** List items, steps, and data figures are organized with **1px hairline borders**, **generous whitespace**, and **deliberate asymmetry** — never repetitive rounded cards with heavy drop shadows.

---

## 2. Typography System (Observed Computed Tokens)

GoShuin relies on a disciplined two-voice typographic contrast (which OcuTrack elevates into a three-voice scientific-editorial system by adding crisp monospaced telemetry):

| Role | Reference Font Stack | Observed Sizes & Rhythm | Translation to OcuTrack |
|---|---|---|---|
| **Display / Editorial Serif** | `Georgia, 'Hiragino Mincho ProN', 'Yu Mincho', serif` (`--serif`) | Hero `clamp(45px, 5vw, 70px)` (`letter-spacing: -0.045em` to `-0.055em`, `line-height: 1.08–1.12`); Section `h2` `clamp(28px, 3vw, 43px)` (`letter-spacing: -0.035em`, `line-height: 1.2`); Subsection `h3` `24px–30px`; Large KPI numerals `40px–43px`; Italic serif numbers (`24px`, `italic`, vermilion) | **`Newsreader`** serif for major headlines, page titles, numbered section titles, italic chapter numerals (`01`, `02`), and large clinical readout numerals. |
| **Interface Sans** | `-apple-system, BlinkMacSystemFont, 'Hiragino Kaku Gothic ProN', 'Yu Gothic', sans-serif` (`--sans`) | Body `14px–16px` (`line-height: 1.8–1.95`); Navigation links `13px`; Micro-eyebrows `10px–11px` (`letter-spacing: 0.12em–0.18em`, uppercase); Button labels `12px–13px` | **`Plus Jakarta Sans`** for navigation, clinical instructions, form controls, SOP checklists, and plain-English interpretations. |
| **Technical Telemetry Mono** | *OcuTrack adaptation* | Used for measurement units (`ms`, `mm/s`, `ratio`), timestamps, pseudonymous IDs (`OT-XXXX`), protocol identifiers, FPS/lux telemetry | **`JetBrains Mono`** (`font-feature-settings: "tnum", "zero"`) for aligned tabular figures, units, timestamps, and instrument overlays. |

---

## 3. Color System (Extracted CSS Variables & Translation)

### Observed GoShuin Palette
- `--paper`: `#FDFCF9` (primary bright paper)
- `--warm-paper`: `#F8F6EF` / `#F9F7F2` (editorial leaf surface)
- `--ink`: `#292824` (warm near-black charcoal)
- `--muted`: `#68665F` (secondary graphite)
- `--line`: `#E5E1D8` / `#D6D1C5` / `#C9C0AB` (hairline dividers)
- `--vermilion` / `--teal` / `--coral`: `#A6362F` / `#943E37` (restrained muted crimson-vermilion accent for active numerals, eyebrows, underlines, and seal badges)
- `--forest`: `#2F493E` / `#2D4338` / `#243F35` (deep architectural forest slate-green for data plots and contrasting editorial sections)
- `--sage`: `#B7C6B3` (subtle botanical/analytical highlight on dark surfaces)

### OcuTrack Adaptation (Clinical Neutrality + Reference Restraint)
Per specification (clean white/off-white surfaces, avoiding beige-heavy or orangish casts, preserving clinical teal + restrained vermilion/red accent):
- **Primary Paper Canvas:** `#FAFAFA` / `#FFFFFF` (crisp alabaster white & neutral off-white `#F5F5F3` subtle secondary panels — clean, clinical, non-beige)
- **Primary Graphite Ink:** `#17181A` (deep neutral graphite)
- **Secondary & Muted Ink:** `#4E5259` and `#71767F`
- **Hairline Borders:** `#E2E4E8` (standard) and `#CBD0D6` (emphasized)
- **Primary Clinical Instrument Dark Surface:** `#142322` / `#101B1A` (deep slate-teal instrument chamber replacing GoShuin's `#243F35` forest chart canvas, pairing crisp off-white/teal telemetry traces with `#D9534F` / `#A6362F` muted vermilion markers)
- **Restrained Reference Red Accent:** `#A6362F` (muted vermilion for chapter numerals, active editorial underline/marker, and critical alerts — restrained, never neon)
- **Clinical Teal Positive / Calibrated Accent:** `#0F766E` (with `#F0FDF9` / `#CCFBF1` subtle clinical verification tint)
- **Clinical Warning Amber:** `#9A5B13` (restrained ochre-amber for quality advisories)

---

## 4. Layout Patterns & Spatial Proportions

1. **Minimal Top Navigation Bar (`53px–64px` height):**
   - Left: Brand wordmark in serif + subtle divider + concise domain descriptor (`OcuTrack | OCULAR TELEMETRY`).
   - Center/Right: Restrained navigation links with crisp bottom underline on the active route (`height: 2px`), `Contents ☰` drawer/index trigger, clean inline language switcher (`EN / HI / ES / FR` with underline under active language — zero pill clutter), staff identity/auth link, protocol guide trigger (`Shift + ?`), and rectangular primary action button.
2. **Hero Composition (`.hero`, `grid-template-columns: 1.06fr 1fr`, `gap: 56px`):**
   - Left column: Thin top hairline rule, uppercase micro-eyebrow (`letter-spacing: 0.14em`), large serif display headline with italic emphasis, concise lead copy (`max-width: 38ch–44ch`), rectangular underline/bordered CTAs (`0px–2px` radius), and bottom hairline rule with 3 specification columns.
   - Right column: Original interactive ocular telemetry artifact framed like a precision folio plate (living iris reticle / 3D ocular canvas) with quiet technical captioning.
3. **Interactive Feature Tour (`#discover-en`, `.app-tour`, `1fr 0.9fr`):**
   - Left column: Serif heading + 4 numbered feature chapters (`01`–`04`) stacked vertically with `1px solid` top/bottom dividers (`border-radius: 0px`). Active chapter receives a soft warm-neutral surface tint (`#F2F2EF`), muted vermilion numeral (`#A6362F`), and horizontal `→` arrow; inactive rows display `↗`.
   - Right column: Synchronized visual stage displaying the real interactive preview/diagram/screenshot centered inside a subtle dotted circular calibration ring, with a square-cornered `Inspect Preview` button opening a full `<dialog>` lightbox viewer (`Esc` & backdrop close).
4. **Three-Step Process Band (`#scan-en`, `.scan-steps`, `repeat(3, minmax(0, 1fr))`):**
   - Split header (`h2` left, concise summary right), followed by 3 horizontal steps connected by a `1px` horizontal timeline rule passing through circular/square step indices (`01`, `02`, `03`), and an expandable `<details>` / accordion below for visual verification screenshots or technical notes.
5. **Two-Column Editorial Callout (`#create-en`, `.generation-actions`, `1fr 1fr`, `gap: 48px`):**
   - Eyebrow + serif `h2` + editorial lead (`18px`), followed by a `1px` top divider and two side-by-side numbered items (`01`, `02`) topped with italic serif vermilion numerals (`24px`), closing with a single muted italic footnote.
6. **Dark Contrast Architectural Spread (`#culture-en`):**
   - Full-bleed deep slate-teal canvas (`#142322`) with warm off-white serif headings, 3-column scientific/methodological pillars, and underlined text links (`text-decoration: underline` with `↗`).
7. **Editorial Data Folio (`#chart-en`, `.chart-folio`, `245px minmax(0, 1fr)`):**
   - Masthead bar (`10px` uppercase left & right).
   - Heading row with serif `h3` + sharp rectangular segmented control (`0px` radius, `1px` border, dark active fill with bottom accent rule).
   - Split folio frame (`border-top: 3px solid #142322`, `1px` outer border):
     - Left `245px` reading column (subtle horizontal ledger grid): selected session/date + vertical vermilion seal badge + stacked serif KPI numbers (`40px`) with units and deltas.
     - Right dark instrument plot canvas (`#142322` with faint dot matrix): Recharts/SVG trajectories with dotted gridlines, highlighted selection band, and bottom caption bar.
   - Bottom horizontal selector strip (`Turn through visits / days`) with tick marks and rectangular active highlight.
8. **FAQ / Protocol Accordion (`#support-en`, `.faq`):**
   - Desktop: Hairline-separated rows (`1px solid`), `+` / `−` toggle indicator, active expanded row receives subtle off-white tint (`#F5F5F3`) and muted vermilion active question title.
   - Mobile (`≤700px`): Compact `<select>` topic selector displaying the active item cleanly without excessive scrolling.
9. **Closing Band & Minimal Institutional Footer (`.closing` + `.site-footer`):**
   - Full-width editorial closing invitation with rectangular CTA (`border-radius: 2px`), followed by a clean footer grid (brand + protocol version, clinical routes, standards, governance/legal, and copyright baseline).

---

## 5. Interaction & Motion Principles

- **Easing Curve:** `--journey-ease: cubic-bezier(0.22, 0.68, 0.2, 1)` — calm, deliberate deceleration with zero bounce or spring wobble.
- **Underline & Arrow Feedback:** Links use subtle bottom rules (`1px`) and directional `→` / `↗` glyphs that translate `3px` on hover.
- **Modal / Lightbox (`<dialog>`):** Clean backdrop, square-cornered close button (`Close ×`), `Escape` key dismissal, responsive scaling.
- **Reduced Motion:** Honors `prefers-reduced-motion: reduce` and avoids cursor followers, floating/bouncing icons, or scroll-jacking.

---

## 6. Shape Language Rules Extracted

- **Buttons:** Rectangular (`0px`–`2px` border radius), `1px` solid borders or hairline underlines. **Zero pill buttons (`rounded-full`) anywhere.**
- **Inputs & Segmented Controls:** Crisp `0px`–`2px` corners, `1px` borders, active focus ring (`2px solid #A6362F` or `#0F766E`).
- **Status Badges & Seals:** Rectangular stamps/monospaced tags (`2px` radius, `1px` border, uppercase tracking) inspired by traditional *hanko* / *goshuin* seal geometry.
- **Charts & Previews:** Clean rectangular frames with `1px` borders and `3px` top accent rule on folio data panels.
