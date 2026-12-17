---
name: Armour Technocast India
description: A steel coupon heated through its length. Temper colours on graphite, hairline specification tables.
colors:
  ground: "#1d2024"
  ground-2: "#262a30"
  rule: "#3a4046"
  ink: "#eef0f2"
  ink-2: "#c3c8ce"
  straw: "#e6c97a"
  straw-hover: "#f1dc9b"
  bronze: "#c78a3a"
  purple: "#7d4687"
  blue: "#2f5fb0"
  bronze-label: "#e0a24f"
  purple-label: "#c590c9"
  blue-label: "#7ea6e6"
  part-plate: "#f4f5f7"
typography:
  display:
    fontFamily: "Saira Variable, Saira, system-ui, sans-serif"
    fontSize: "clamp(3rem, 6.4vw, 5.75rem)"
    fontWeight: 850
    lineHeight: 0.98
    letterSpacing: "-0.01em"
    fontVariation: "'wdth' 112"
  headline:
    fontFamily: "Saira Variable, Saira, system-ui, sans-serif"
    fontSize: "clamp(2.25rem, 5vw, 4.25rem)"
    fontWeight: 800
    lineHeight: 0.98
    letterSpacing: "-0.01em"
    fontVariation: "'wdth' 112"
  title:
    fontFamily: "Saira Variable, Saira, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 800
    lineHeight: 1.1
    letterSpacing: "-0.01em"
    fontVariation: "'wdth' 112"
  numeral:
    fontFamily: "Saira Variable, Saira, system-ui, sans-serif"
    fontSize: "clamp(4rem, 8vw, 7rem)"
    fontWeight: 850
    lineHeight: 0.85
    fontVariation: "'wdth' 112"
  body:
    fontFamily: "Saira Variable, Saira, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.55
  lede:
    fontFamily: "Saira Variable, Saira, system-ui, sans-serif"
    fontSize: "1.375rem"
    fontWeight: 400
    lineHeight: 1.45
  label:
    fontFamily: "Saira Variable, Saira, system-ui, sans-serif"
    fontSize: "0.975rem"
    fontWeight: 600
    lineHeight: 1.55
rounded:
  none: "0px"
spacing:
  pad: "clamp(1.25rem, 4vw, 3rem)"
  wrap: "90rem"
  section: "clamp(4rem, 9vw, 8rem)"
  gap-sm: "0.5rem"
  gap-md: "1.25rem"
  gap-lg: "2rem"
components:
  button-fill:
    backgroundColor: "{colors.straw}"
    textColor: "{colors.ground}"
    typography: "{typography.body}"
    rounded: "{rounded.none}"
    padding: "1.1rem 1.75rem"
  button-fill-hover:
    backgroundColor: "{colors.straw-hover}"
  button-line:
    backgroundColor: "transparent"
    textColor: "{colors.straw}"
    rounded: "{rounded.none}"
    padding: "1.1rem 1.75rem"
  button-line-hover:
    backgroundColor: "{colors.straw}"
    textColor: "{colors.ground}"
  input:
    backgroundColor: "{colors.ground-2}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "0.85rem 1rem"
  band-straw:
    backgroundColor: "{colors.straw}"
    textColor: "{colors.ground}"
    padding: "clamp(1.5rem, 2.6vw, 2.5rem)"
    height: "27rem"
  band-bronze:
    backgroundColor: "{colors.bronze}"
    textColor: "{colors.ground}"
  band-purple:
    backgroundColor: "{colors.purple}"
    textColor: "#ffffff"
  band-blue:
    backgroundColor: "{colors.blue}"
    textColor: "#ffffff"
  spec-row:
    textColor: "{colors.ink}"
    padding: "0.9rem 0"
  industry-chip:
    textColor: "{colors.ink}"
    padding: "0.5rem 1rem"
  part-tile:
    backgroundColor: "{colors.part-plate}"
    textColor: "{colors.ground}"
    height: "21rem"
---

# Design System: Armour Technocast India

## Overview

**Creative North Star: "The Heated Coupon"**

A steel test coupon heated along its length shows the temper colours in order: pale straw, bronze, purple, blue. The page borrows that sequence as its only colour and as its spine. The same order numbers Armour's four steps (sand casting, machining, assembling, finished part), so colour carries meaning and is never decoration. Everything else is graphite and cool grey ink, set in Saira, a wide engineered grotesque.

The system is flat and ruled. Structure comes from 1px hairlines, tonal graphite steps and full-bleed colour fields, not from cards, shadows or rounded tiles. Part photographs are multiplied into a colour field so the metal takes the temper colour; on the parts grid they sit on a pale plate. Specification is shown as plain definition tables, because the buyer is verifying, not browsing.

**Key Characteristics:**
- Graphite ground (#1d2024) with a white reversed logo; light type on dark throughout.
- Four temper colours own regions: the coupon, the four process bands, the enquiry field and the network rule.
- Saira variable with width pushed to 112% for display and 100% for text.
- Hairline rules (#3a4046), square corners, no shadows, no cards.
- One straw accent for every action and every focus ring.

## Colors

A graphite field with one four-step temper scale that appears only as full fields, gradients and stage numerals.

### Primary
- **Pale Straw** (#e6c97a): the action colour. Fill and outline buttons, focus ring, selection, hover underline on nav, spec heading rule, FAQ plus mark, stage 1 and band 1. Hover lightens to #f1dc9b.

### Secondary
- **Bronze** (#c78a3a): band 2, city divider rule, second stop of the gradients.
- **Heat Purple** (#7d4687): band 3.
- **Quenched Blue** (#2f5fb0): band 4, final stop of the gradients.

### Neutral
- **Graphite** (#1d2024): page ground, text on straw and bronze fields, form panel.
- **Graphite Lifted** (#262a30): the specification section ground, input fill, industries panel.
- **Hairline** (#3a4046): every rule and input border.
- **Ink** (#eef0f2): body and headings on graphite.
- **Ink Muted** (#c3c8ce): ledes, captions, table labels, answers.
- **Part Plate** (#f4f5f7): pale ground behind part photographs on the parts grid.

### Named Rules
**The Temper Order Rule.** Straw, bronze, purple, blue always run in that order, left to right or top to bottom, and always map to stages 1 to 4. Never use them as unordered category colours.

**The Colour Is A Field Rule.** Temper colours appear as filled regions or gradients, never as thin borders, tags or icon tints. The one thin use of the whole scale is the 6px network rule.

## Typography

**Display, Body and Label Font:** Saira Variable (`@fontsource-variable/saira`, wdth axis), fallback Saira, system-ui, sans-serif. A single family; hierarchy comes from weight and the width axis.

### Hierarchy
- **Display** (850, clamp 3rem to 5.75rem, 0.98, -0.01em, width 112%): the hero headline only, three stacked block spans.
- **Headline** (800, clamp 2.25rem to 4.25rem, 0.98, width 112%): section h2.
- **Title** (800, 1.5rem, 1.1, width 112%): h3, band titles, specification group headings.
- **Numeral** (850, clamp 4rem to 7rem, 0.85, width 112%): band step numbers; stage numbers on the coupon use clamp 1.75rem to 2.6rem.
- **Body** (400, 1.125rem, 1.55, measure 62ch): paragraphs. Ledes are 1.375rem muted, max 30rem.
- **Label** (600 to 700, 0.95 to 1.125rem): nav, buttons (width 105%), form labels, captions, table terms in muted ink.

### Named Rules
**The Width Carries Rank Rule.** Rank is set by weight 800 or more and width 112% together; body stays at 100% width. Never add a second family.

## Layout

A 90rem centred wrap with fluid side padding (clamp 1.25rem to 3rem). Sections use a vertical rhythm of clamp 4rem to 8rem. Section heads are a two-column grid (headline, then a 26rem muted paragraph) aligned to the baseline. The hero is two equal columns, copy left and the 630:640 coupon right. The facts strip is four columns divided by hairlines. Process bands are four edge-to-edge columns. Parts use a 12-column grid with 3px gutters; specification is two columns of definition tables (term column 11rem). Breakpoints: 62rem collapses hero, heads, enquiry and spec to one column and bands to two; 36rem makes bands single column, stacks buttons full width and recomposes the coupon to 4:5.

## Elevation & Depth

None. The system is flat. Depth is tonal (graphite versus lifted graphite versus the pale part plate) and by full-bleed colour. The sticky header is 94% graphite with a hairline below. The only blending effects are `mix-blend-mode: multiply` on part photos and edge masks that fade photos into their field.

### Named Rules
**The No Shadow Rule.** No box-shadow anywhere. Separation is a hairline, a tone step, or a colour field.

## Shapes

Square. Every button, input, chip, band and tile has a 0 radius. Hairlines are 1px (`--rule`), emphasis rules are 2px (straw under spec headings, bronze between city names, button borders) and the network rule is 6px with a gradient border-image. The coupon is clipped to its rectangle; the part photos are masked, not framed.

## Components

### Buttons
Blunt, wide and square. 2px straw border, 1.1rem by 1.75rem padding, 700 weight at 1.125rem. **Fill** is straw with graphite text, hovering to #f1dc9b. **Line** is transparent with straw text and inverts to straw fill on hover. Active presses down 1px. Focus is a 3px straw outline offset 3px. A small inline glyph may lead the WhatsApp button.

### Navigation
Sticky graphite bar, 6.25rem tall, logo at 5rem high, text links at 600 weight with a 2px underline that turns straw on hover. The final link is "Request a quote" in straw. Below 62rem only that link remains.

### Signature: The Coupon
A 630:640 field with a left-to-right gradient straw to bronze to purple to blue, the impeller photo multiplied into it with top and bottom fade masks, and a four-column stage strip (94% graphite) at its foot. Stage numerals are tinted to their temper step (#e6c97a, #e0a24f, #c590c9, #7ea6e6, lightened for contrast on graphite).

### Signature: Process Bands
Four full-height colour fields, each with a very large step numeral, a title pushed to the bottom with `margin-top: auto`, and a hairless list. Text is graphite on straw and bronze, white on purple and blue. They fill in sequence on scroll via a CSS view timeline.

### Specification Tables
The proof component. A 2px straw rule under each h3, then rows of a muted term (11rem) and a 500 weight value, each separated by a 1px hairline. Secondary notes (Outsourced, machine make) sit under the value in muted small text.

### Facts Strip
Four hairline-divided cells, 600 weight lead with a muted small second line, framed by top and bottom hairlines.

### Inputs
Lifted graphite fill, 1px hairline border, 0 radius, 0.85rem by 1rem padding, inherits Saira. Focus becomes a 3px straw outline with a straw border. Labels stack above at 600 weight. The form sits on a graphite panel inside the gradient enquiry field.

### Chips, Part Tiles, FAQ
Industry chips are 1px hairline outlines, 600 weight, square. Part tiles are pale plates (#f4f5f7) with multiplied photo, edge mask, bold caption bottom left, and a 1.04 scale on hover. FAQ items are hairline-separated details with 1.375rem 700 summaries and a straw plus built from two gradients that rotates 45 degrees when open.

## Do's and Don'ts

### Do:
- **Do** keep the ground graphite (#1d2024) and use temper colours only as ordered fields: #e6c97a, #c78a3a, #7d4687, #2f5fb0.
- **Do** use straw (#e6c97a) as the sole action and focus colour, with a 3px outline offset 3px.
- **Do** set rank with Saira weight 800 to 850 at 112% width, and body at 400 and 100%.
- **Do** separate content with 1px #3a4046 hairlines and tonal graphite (#262a30), keeping corners square.
- **Do** present capability as definition rows (term, value, optional muted note) and label outsourced work in the note line.
- **Do** keep content visible by default; animate only via a script-added `.js` class and honour `prefers-reduced-motion`.

### Don't:
- **Don't** add cards, rounded tiles, icon tiles, drop shadows or a second typeface.
- **Don't** use temper colours as thin tags, borders (outside the 6px network rule) or unordered categories.
- **Don't** fall back to a dark photo with a red button; the colour is the straw and the metal.

## Not canonized

Defects and drift the build carries, recorded so they are not inherited: inline `style=` attributes in index.astro (parts top padding, specification ground, enquiry paragraph); a one-off WhatsApp glyph inside buttons; stage-label tints and `#f1dc9b` hover recorded only because the build uses them as reused values, not as new tokens; part photographs pending rights confirmation; an open TODO about in-house versus outsourced tests.
