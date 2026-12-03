---
name: A IA acerta, erra... e nem sabe que errou
description: Daylight photographic light-table workshop bench for live community AI demonstrations
colors:
  light-table-bg: "#f3f2ee"
  bench-surface: "#ffffff"
  recessed-tray: "#eae8e1"
  hairline-rule: "#d8d5cc"
  hairline-strong: "#b9b4a8"
  charcoal-ink: "#17181a"
  slate-muted: "#52555b"
  teal-primary: "#0d6e6e"
  teal-soft: "#e7f3f2"
  teal-border: "#8ec5c3"
  safelight-vermilion: "#b83b1d"
  vermilion-soft: "#fcece8"
  vermilion-border: "#e5a495"
  ochre-warning: "#9f5807"
  ochre-soft: "#fdf4e6"
  ochre-border: "#e2be86"
typography:
  display:
    fontFamily: "\"Bricolage Grotesque\", system-ui, -apple-system, sans-serif"
    fontSize: "1.72rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.02em"
  body:
    fontFamily: "\"Public Sans\", system-ui, -apple-system, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "0em"
  mono:
    fontFamily: "\"JetBrains Mono\", ui-monospace, SFMono-Regular, monospace"
    fontSize: "0.875rem"
    fontWeight: 500
    lineHeight: 1.25
    letterSpacing: "0em"
    fontFeature: "tnum"
rounded:
  sm: "6px"
  md: "10px"
  pill: "999px"
spacing:
  xs: "6px"
  sm: "12px"
  md: "16px"
  lg: "20px"
  xl: "28px"
components:
  button-primary:
    backgroundColor: "{colors.teal-primary}"
    textColor: "{colors.bench-surface}"
    rounded: "{rounded.sm}"
    padding: "9px 16px"
    height: "44px"
  button-secondary:
    backgroundColor: "{colors.bench-surface}"
    textColor: "{colors.charcoal-ink}"
    rounded: "{rounded.sm}"
    padding: "9px 16px"
    height: "44px"
  station-tab:
    backgroundColor: "transparent"
    textColor: "{colors.slate-muted}"
    padding: "11px 12px"
---

# Design System: A IA acerta, erra... e nem sabe que errou

## Overview

**Creative North Star: "The Daylight Photographic Light-Table"**

Designed for bright community spaces and overhead projectors where 5 to 20 non-technical participants inspect real photographs side by side with machine outputs. Surfaces recall neutral daylight sorting tables, exposed film strips, and mechanical calibration ticks rather than marketing landing pages or dark neon dashboards.

Color carries strict semantic duties rather than brand decoration: deep teal tracks the balanced baseline model and accurate detections, safelight vermilion exposes biased model inversions, and dark ochre highlights forced high-certainty errors on unfamiliar subjects.

**Key Characteristics:**
- Neutral high-contrast light-table surfaces (`#f3f2ee` field and `#ffffff` workbench) legible on sunny rooms and low-contrast projectors.
- Hairline `1px` borders without drop shadows or nested box-inside-box clutter.
- Self-hosted Latin and Latin-ext variable fonts bundled in `public/fonts/` so offline PWA operation renders identically to online deployment.
- Strict everyday Portuguese copy and tabular numeric counters for probabilities and workshop metrics.

## Colors

Three functional semantic pigments operate over a warm neutral stone-gray photographic field.

### Primary
- **Deep Teal (`{colors.teal-primary}`):** Anchors primary workshop calls to action, the active station indicator bar, and all balanced baseline model readouts. Paired with `{colors.teal-soft}` wash and `{colors.teal-border}` hairline edges.

### Secondary
- **Safelight Vermilion (`{colors.safelight-vermilion}`):** Reserved for the intentionally biased model outputs, subgroup accuracy drops, and error warnings. Paired with `{colors.vermilion-soft}` and `{colors.vermilion-border}`.

### Tertiary
- **Dark Amber Ochre (`{colors.ochre-warning}`):** Marks forced false-confidence results on out-of-distribution inputs and Grad-CAM attention toggles, meeting WCAG AA contrast against `{colors.ochre-soft}`.

### Neutral
- **Light-Table Field (`{colors.light-table-bg}`):** Full-page ambient background.
- **Bench Surface (`{colors.bench-surface}`):** Primary workspace panel and sticky top bar.
- **Recessed Tray (`{colors.recessed-tray}`):** Toggle bars, offline badge ground, and canvas surrounds.
- **Hairline Rule (`{colors.hairline-rule}`) and Strong Hairline (`{colors.hairline-strong}`):** All structural division lines and interactive borders.
- **Charcoal Ink (`{colors.charcoal-ink}`) and Slate Muted (`{colors.slate-muted}`):** Primary body/display ink and secondary helper ink.

**The Single-Duty Pigment Rule.** Teal always signals the balanced model and forward progress; vermilion always signals bias or failure; ochre always signals overconfident mistakes or heat attention. Never assign semantic hues decoratively.

## Typography

**Display Font:** Bricolage Grotesque (self-hosted variable WOFF2, weights 600–700)
**Body Font:** Public Sans (self-hosted variable WOFF2, weights 400–700)
**Label/Mono Font:** JetBrains Mono (self-hosted variable WOFF2, weights 400–600)

**Character:** Geometric warmth in titles paired with highly legible grotesque body text and strict `tabular-nums` alignment on live percentages, latency counts, and pixel luminance grids.

### Hierarchy
- **Display** (700, `clamp(1.18rem, 2vw, 1.5rem)`, line-height `1.2`, tracking `-0.02em`): Application bar heading (`h1`).
- **Headline** (700, `clamp(1.32rem, 2.2vw, 1.72rem)`, line-height `1.2`, tracking `-0.02em`): Station panel titles (`h2`).
- **Title** (700, `1.02rem`): Bench subpanel titles (`h3`).
- **Body** (400–600, `1rem`, line-height `1.5`, measure `<= 68ch`): Explanations, facilitator notes, and participant survey prompts.
- **Mono Data** (500–600, `0.78rem`–`0.95rem`): Certainties, subgroup comparisons, matrix luminance numbers, and tick graduations.

## Layout

Single-column sticky top header plus 5-station horizontal wayfinding bar (`repeat(5, minmax(0, 1fr))` on desktop, wrapping 2-up at `<= 960px` so every step label stays legible without horizontal clipping) above a centered `1240px` max-width bench. Inside each station, work splits into a `1.02fr / 1fr` asymmetric workbench placing visual inspection left and live meters/controls right.

## Elevation & Depth

Flat tonal layering and crisp `1px` rules replace card shadows across the interface. Only `.scale-pointer` carries a minimal `0 1px 3px rgba(0, 0, 0, 0.25)` contact lift to mark its movable measuring bead over the forced-choice track.

**The No-Ghost-Card Rule.** Containers declare boundaries via subtle `1px solid` rules and background shifts (`#ffffff` vs `#f3f2ee`), never stacking shadows on borders or enclosing subsections inside nested bordered cards.

## Shapes

Sharp functional geometry: `6px` (`--radius-sm`) on buttons, inputs, thumbnails, and light-table frames; `10px` (`--radius-md`) on the outer station workbench; `999px` pill geometry strictly on compact status badges, filter chips, and the certainty track.

## Components

### Buttons
- **Shape:** `6px` crisp radius (`--radius-sm`), minimum `44px` touch target height.
- **Primary:** Deep teal fill (`#0d6e6e`), white bold ink, darkening to `#095858` on hover.
- **Secondary / Ghost:** White or transparent ground with `1px` strong hairline stroke shifting to `#eae8e1` on hover.

### Navigation
- **5-Station Wayfinding Bar:** Grid of 5 full-bleed segments showing step number, everyday title, and estimated minutes; active step adds a solid `3px` teal bottom indicator inside `#ffffff`.

### CertaintyScale (Signature Component)
- Two-bucket horizontal gauge pitting `Gato` (left) directly against `Cachorro` (right) with a `50%` centerline labeled `Sem opção "Não sei"`, `0%-100%` tabular graduation ticks, and an animated position bead (`240ms cubic-bezier(0.22, 1, 0.36, 1)`).

### AttentionPhoto (Signature Component)
- Uncropped contain-mapped `<canvas>` stage drawing live photos and aligned `18x18` Grad-CAM overlays, paired with an interactive toggle (`Mostrar onde a IA olhou`) and caption row.

## Do's and Don'ts

### Do:
- **Do** keep all inference, camera/file photos, and Grad-CAM heatmaps strictly ephemeral in browser RAM.
- **Do** preserve everyday Portuguese phrasing on every visitor-facing label and put ML terms only inside the optional `Guia do mediador` strip.
- **Do** mark interactive touch controls at least `44px` tall for handheld smartphone testing.

### Don't:
- **Don't** add emojis, kicker eyebrows above headings, gradient text, or single-side accent stripes.
- **Don't** place bordered cards inside bordered cards; separate horizontal bands (such as discussion questions) with clean hairline rules.
- **Don't** link external CDN fonts that break offline PWA resilience.
