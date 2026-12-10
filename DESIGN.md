---
name: QR code generator
description: A precise, warm QR workspace in Sakuna’s portfolio visual system.
colors:
  light-page: "#faf9f6"
  light-surface: "#ffffff"
  light-ink: "#292524"
  light-body: "#62574e"
  light-muted: "#75665f"
  light-accent: "#9f1239"
  light-accent-hover: "#881337"
  light-accent-wash: "#fcecf1"
  light-line: "#e7dfdb"
  light-button-text: "#ffffff"
  light-control-border: "#c9bcb5"
  light-selection-bg: "#f5d5df"
  light-selection-ink: "#4c1426"
  light-positive: "#2b6249"
  light-error: "#a51d35"
  dark-page: "#1b1719"
  dark-surface: "#261f23"
  dark-ink: "#f7f0f3"
  dark-body: "#cbbbc1"
  dark-muted: "#b5a0aa"
  dark-accent: "#fda4af"
  dark-accent-hover: "#fecdd3"
  dark-accent-wash: "#47242e"
  dark-line: "#4b3b42"
  dark-button-text: "#3b1221"
  dark-control-border: "#735663"
  dark-selection-bg: "#733348"
  dark-selection-ink: "#fff3f6"
  dark-positive: "#a1cfb5"
  dark-error: "#ffb4bd"
  qr-black: "#171717"
  qr-navy: "#183450"
  qr-forest: "#214f3c"
  qr-charcoal: "#45414a"
  light-glass: "rgba(255, 253, 249, .76)"
  light-glass-control: "rgba(255, 255, 255, .68)"
  light-glass-selected: "rgba(255, 255, 255, .94)"
  light-glass-highlight: "rgba(255, 255, 255, .96)"
  light-glass-rim: "rgba(255, 255, 255, .56)"
  dark-glass: "rgba(38, 31, 35, .8)"
  dark-glass-control: "rgba(255, 255, 255, .065)"
  dark-glass-selected: "rgba(253, 164, 175, .16)"
  dark-glass-highlight: "rgba(255, 255, 255, .16)"
  dark-glass-rim: "rgba(255, 255, 255, .085)"
typography:
  display:
    fontFamily: "Manrope, sans-serif"
    fontSize: "clamp(30px, 3.2vw, 40px)"
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: "-.035em"
  body:
    fontFamily: "Manrope, sans-serif"
    fontSize: "15px"
    lineHeight: 1.6
  title:
    fontFamily: "Manrope, sans-serif"
    fontSize: "15px"
    fontWeight: 600
  tab:
    fontFamily: "-apple-system, BlinkMacSystemFont, Manrope, sans-serif"
    fontSize: "14px"
    fontWeight: 500
  label:
    fontFamily: "Manrope, sans-serif"
    fontSize: "13px"
    fontWeight: 600
  control:
    fontFamily: "Manrope, sans-serif"
    fontSize: "12px"
    fontWeight: 500
  help:
    fontFamily: "Manrope, sans-serif"
    fontSize: "12px"
    lineHeight: 1.6
rounded:
  small: "4px"
  preset: "16px"
  upload: "20px"
  compact: "24px"
  button: "26px"
  input: "28px"
  header-mobile: "32px"
  dock: "34px"
  header: "36px"
  preview: "12px"
spacing:
  step-4: "4px"
  step-8: "8px"
  step-12: "12px"
  step-16: "16px"
  step-20: "20px"
  step-24: "24px"
  step-28: "28px"
  step-32: "32px"
  step-40: "40px"
  step-48: "48px"
  step-64: "64px"
components:
  button-primary:
    backgroundColor: "{colors.light-accent}"
    textColor: "{colors.light-button-text}"
    typography: "{typography.control}"
    rounded: "{rounded.button}"
    padding: "12px"
    height: "48px"
  button-primary-hover:
    backgroundColor: "{colors.light-accent-hover}"
  button-primary-dark:
    backgroundColor: "{colors.dark-accent}"
    textColor: "{colors.dark-button-text}"
  button-secondary:
    backgroundColor: "{colors.light-glass-control}"
    textColor: "{colors.light-ink}"
    typography: "{typography.control}"
    rounded: "{rounded.button}"
    padding: "12px"
    height: "48px"
  url-input:
    backgroundColor: "{colors.light-glass-control}"
    textColor: "{colors.light-ink}"
    rounded: "{rounded.input}"
    padding: "0 16px"
    height: "56px"
  tabs:
    backgroundColor: "{colors.light-glass-control}"
    textColor: "{colors.light-body}"
    typography: "{typography.tab}"
    rounded: "{rounded.input}"
    padding: "4px"
  tab-selected:
    backgroundColor: "{colors.light-glass-selected}"
    textColor: "{colors.light-accent}"
    rounded: "{rounded.compact}"
    padding: "12px 24px"
    height: "44px"
  preset:
    backgroundColor: "{colors.light-glass-control}"
    textColor: "{colors.light-body}"
    rounded: "{rounded.preset}"
    padding: "12px 8px"
  preset-selected:
    backgroundColor: "{colors.light-glass-selected}"
    textColor: "{colors.light-accent}"
---

# Design System: QR code generator

## Overview

**Creative North Star: "The Portfolio Workspace"**

The portfolio workspace carries Sakuna’s existing ivory and burgundy light theme, plum and rose dark theme, and Manrope content typography into a precise, warm, unhurried utility. Floating liquid-glass navigation, rounded controls, inset highlights, and soft shadows now follow the same portfolio system. This records the implemented visual world and the user’s explicit request to carry over its glass design and menu.

The density comes from small, clearly labeled choice sets with visible geometric samples. Translucent chrome frames an opaque QR proof whose colors stay independent of appearance. The interface uses one accent for actions, selection, and focus. State-color transitions, smooth anchor scrolling, a small pressed-button response, and loading rotation provide feedback; reduced motion removes transitions, animation, and smooth scrolling. Gradients remain excluded: inset edges provide the glass sheen.

**Key Characteristics:**

- Exact portfolio colors and glass treatments in light and dark appearances.
- Locally hosted Manrope content with the portfolio’s system-font navigation stack.
- Floating blurred header and a safe-area-aware mobile navigation dock.
- Inset highlights and soft shadows around pill and rounded controls.
- Geometric presets and an opaque, theme-independent QR proof.

## Colors

The palette combines warm ivory and burgundy by day with deep plum and soft rose by night. The frontmatter records each observed CSS role in both appearances; values are normative there.

### Primary

- **Burgundy / Rose:** light-accent and dark-accent identify primary export, selected presets, active tabs, focus, and the masthead’s punctuation. Their hover partners brighten or deepen the same hue.
- **Rose Wash / Plum Wash:** accent-wash backgrounds mark upload hover and selected controls in reduced-transparency or higher-contrast modes.
- **White / Dark Burgundy button text:** button-text supplies the appropriate contrast for each appearance’s primary fill.

### Neutral

- **Ivory / Deep Plum:** page colors form the uninterrupted application canvas.
- **White / Plum Surface:** surface colors identify the invalid preview region and opaque accessibility fallbacks.
- **Warm Ink / Pale Rose Ink:** ink colors carry headings, entered values, and secondary actions.
- **Warm Brown / Dusty Rose:** body colors support descriptive text; muted partners carry metadata and help.
- **Warm Hairline / Plum Hairline:** line colors separate the preview column and footer and form subtle inset control outlines. Stronger control-border colors define editable fields.
- **Warm Glass / Plum Glass:** glass colors support the blurred header and mobile dock. Glass-control supplies translucent control fills; glass-selected lifts the active segment or tile. Glass-highlight and glass-rim create bright inset edges without gradients. Exact RGBA values in frontmatter match the portfolio in both appearances.
- **Rose Selection / Wine Selection:** selection-bg and selection-ink provide browser text-selection contrast.
- **Forest / Pale Sage:** positive colors accompany validation and export feedback. **Cranberry / Pale Coral** error colors accompany readable error text and field borders.

QR artifact choices are deliberately separate from the appearance system: black, navy, forest, burgundy, and charcoal ink; white, ivory, or transparent background. Burgundy reuses the light accent and ivory reuses the light page color, even when the UI is dark. The white preview stage and neutral checker pattern represent the artifact’s background rather than a theme surface.

The sidecar’s generated tonal ramps are reference swatches for the design panel, not additional application tokens.

**The Portfolio Continuity Rule.** Preserve the portfolio’s exact theme and glass colors, Manrope content typography, and system-font navigation stack; never introduce gradients.

**The Stable Artifact Rule.** Changing the interface theme must not change the QR code’s selected ink or background.

## Typography

**Display Font:** Manrope (with sans-serif fallback).

**Body Font:** Manrope (with sans-serif fallback).

**Navigation Font:** -apple-system, BlinkMacSystemFont, Manrope, sans-serif, matching the portfolio header and dock.

**Character:** Manrope keeps the editor’s content in the portfolio’s visual world, while the native navigation stack matches its glass menu. The locally copied variable font supplies weights from 200 through 800; the interface chiefly uses regular, medium, and semibold weight.

### Hierarchy

- **Display:** medium-weight page heading with tight tracking. Its fluid desktop role is recorded in frontmatter; mobile fixes the size to 32px, then 28px at the narrowest breakpoint.
- **Title:** semibold destination label and medium logo heading; preview heading is a smaller semibold treatment (14px).
- **Body:** introductory description with comfortable line height; mobile reduces it to 13px.
- **Tab:** medium system-stack labels distinguish navigation with an accent-colored selected glass pill. Mobile tabs use 13px text; dock labels use 11px text with 14px line height.
- **Label:** semibold field legends; controls and explanatory labels use smaller regular or medium text without uppercase tracking.
- **Help:** muted sentence-case guidance; captions, resolution metadata, and footer use 11px text. Resolution numbers use tabular numerals.

## Layout

The desktop container is capped at 1200px and uses 48px side gutters. The floating header is sticky at a top inset of at least 20px, grows for the top safe area, has a 76px minimum height, and begins with 20px top margin. Its internal padding is 12px vertically and 16px horizontally. Intro spacing is 48px above and 40px below, growing to 56px and 48px at widths of at least 1400px.

The editor uses an asymmetric two-column grid (1.3fr / 1fr) with a 64px gap. The destination and tabbed editor share the left column. A sticky preview occupies the right column, starting 116px from the top, with a 40px inset and a fine left divider. This is the current editor composition, not a required layout for every future surface. Controls chiefly follow a 4px spacing rhythm; choice gaps are 8px and field-group spacing is 28px.

At 1100px and below, side gutters become 32px, the grid gap becomes 32px, preview inset becomes 28px, and corner control groups stack. At 760px and below, the container uses 20px gutters and a 560px cap; the workspace becomes one column in destination, preview/export, customization order. The preview loses stickiness and its divider; the code stage caps at 360px. The header uses a 64px minimum height, 12px top inset and margin, 8px by 10px padding, and 12px outer gutters; the portfolio link disappears. At 380px and below, content gutters reduce to 16px and corner groups stack again. Body minimum width is 320px.

The mobile dock is fixed above the bottom safe area with a 12px gap. It caps at 480px wide and subtracts side safe areas from its available width. Its four equal navigation items are at least 56px tall; its shell padding is 6px. Body padding reserves 100px plus the bottom safe area beneath the footer. Native anchor navigation uses 120px top scroll padding on desktop and 104px top and bottom scroll padding on mobile, keeping destinations clear of floating chrome.

Export buttons are at least 48px tall; tabs, choices, reset, and appearance control have 44px minimum heights. The URL field is 56px tall on desktop and 52px on mobile; its input type size grows to 16px on mobile.

## Elevation & Depth

Liquid-glass chrome uses the portfolio’s translucent fills, soft cast shadows, and inset highlights. The header and mobile dock blur the content beneath them (24px) and increase saturation (160%). Glass controls sit within that shell language through a lighter shadow and fine inset edge. The primary export has its own restrained cast shadow and bright top edge. The QR proof remains opaque, preserving the artifact’s contrast and chosen colors.

### Shadow Vocabulary

- **Floating Glass:** the theme-specific glass-shadow token combines a soft ambient shadow, highlighted top edge, and thin inner rim. Use for the header and mobile dock.
- **Glass Control:** glass-control-shadow combines a small ambient shadow, highlighted top edge, and the line-color inner outline. The root definition is shared by both appearances; its highlight and line references resolve with the theme.
- **Selected Segment:** a compact cast shadow and highlighted top edge lift the selected tab.
- **Primary Action:** a compact cast shadow and translucent white inset top edge give the filled export button the portfolio’s pressed-glass character. Exact shadow values live in the sidecar.

Unsupported backdrop filtering makes the header and dock opaque surface-colored shells. Reduced-transparency or higher-contrast preferences also make presets, tabs, appearance selection, fields, upload, and secondary buttons opaque; selected controls use accent-wash. These fallbacks preserve selection, focus, and geometry.

**The Glass Edge Rule.** Create sheen with inset highlights and rims; never add a gradient overlay.

**The Opaque Proof Rule.** Keep glass effects in the interface chrome and controls; keep the QR proof free of translucency and backdrop blur.

## Shapes

Rounded pills and softly curved tiles follow the portfolio’s glass menu. Export actions use 26px corners; the URL field and segmented shell use 28px corners. Individual tabs and compact presets use 24px corners. Geometric preset tiles use 16px corners; the upload region uses 20px. The header rounds to 36px on desktop and 32px on mobile; the mobile dock uses 34px corners around 28px items.

The QR preview retains its 12px corner and square interior proof. Thumbnails and background swatches retain 4px corners. Icon controls and color swatches are circular. These UI curves do not constrain QR geometry: square, rounded, dot, and soft module samples remain distinct artifact options. Focus and validation outlines remain explicit against the translucent material.

## Components

### Buttons

Pill actions pair clear labels with thin inline icons. Primary export uses the accent fill and contrast button-text color, a soft cast shadow, and a white inset highlight; hover uses accent-hover. Secondary copy uses glass-control, the shared control shadow, and ink text; hover uses glass-selected. Both have 26px corners, medium control type, 12px padding, 8px icon gap, and 48px minimum height. Pressing an enabled button scales it to 0.98. General focus is a 2px accent outline offset by 4px. Disabled buttons reduce opacity to 0.45 and use a not-allowed cursor. Loading replaces the icon and label; status messages below the actions announce the result.

### Cards / Containers

The floating header and mobile dock share a blurred glass shell with theme-specific ambient shadows and inset rims. The header brand icon sits on a small circular glass backing; appearance selection sits in a highlighted pill. The current editor has no generic content-card wrapper. The preview is a square, clipped stage with 12px padding on desktop and 8px on mobile. Its white backing remains stable across UI themes. Transparent output uses a neutral 16px SVG checker. The upload zone uses glass-control, a dashed control border, 20px corners, inset highlight, 24px padding, and 196px minimum height; hover and drag state use accent-wash and an accent border.

### Inputs / Fields

The URL field is an inline icon, editable text, optional circular clear button, and validation check within a translucent pill. It uses glass-control, a control border, and an inset highlight. Focus within changes the border to accent and adds a 2px accent outline with 2px offset. Invalid input adds an error border and readable error guidance; a valid value adds a positive check. The field retains a visible associated label and help text. Empty input shows a subdued example QR; invalid input replaces the artifact with a recovery state. Exports are disabled until the displayed code is valid.

### Navigation

Style, Colors, and Logo form a glass segmented menu with 4px shell padding and 4px gaps. The shell uses glass-control and inset highlights and rim; 44px minimum-height segments use rounded corners. The active segment uses glass-selected, accent text, and a compact shadow. Text becomes ink on hover. Arrow keys wrap between tabs; Home and End move to the first and last. Only the selected tab sits in the tab order. An uploaded logo adds a small accent dot beside Logo.

On mobile, a fixed glass dock links Style, Colors, Logo, and Preview. The first three are native anchors to customization that also select the corresponding tab; Preview anchors to the proof. The active location uses glass-selected, accent text, and an inset highlight. Section intersection updates the location state as the user scrolls. Dock items retain visible focus with an inward outline offset. The System / Light / Dark appearance selector follows live operating-system changes in System mode and retains a manual choice between visits. Header, segmented menu, and dock use the portfolio’s system-font stack.

### Geometric Presets

Preset tiles are native labeled radio controls in an equal-width row. Resting tiles use glass-control and glass-control-shadow. A selected tile uses glass-selected, accent text, and an accent inset outline with a highlighted top edge; optional sample geometry adopts the accent. Hover also uses glass-selected. Keyboard focus adds a 2px accent outline with 3px offset. Samples are inline SVG geometry, so their visual explanation stays consistent with the produced artifact. Compact margin and resolution choices keep the same selection language with 24px corners and no sample.

State changes transition color, background, and border over 160ms with the existing eased curve. Loading icons rotate linearly over one second. Anchor navigation scrolls smoothly. The reduced-motion media query removes transitions, animation, and smooth scrolling.

## Do's and Don'ts

### Do:

- **Do** preserve exact portfolio light, dark, and glass colors and use System as the initial appearance.
- **Do** use Manrope for content and the portfolio’s system-font stack for glass navigation.
- **Do** retain visible focus treatments and native radio semantics for presets.
- **Do** show the same geometric idea in the preset sample and resulting QR artifact.
- **Do** keep QR ink and background stable while the interface theme changes.
- **Do** retain reduced-motion, reduced-transparency, and higher-contrast fallbacks.
- **Do** reserve safe-area spacing and document clearance for the floating mobile dock.

### Don't:

- **Don’t** use gradients.
- **Don’t** replace the established portfolio palette or introduce another display font.
- **Don’t** apply glass translucency or backdrop blur to the QR proof.
- **Don’t** rely on accent color alone to communicate selected, invalid, or ready states.
- **Don’t** recolor the QR proof to match dark appearance.
