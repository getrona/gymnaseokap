---
inclusion: always
---

# Design system — "From darkness to light"

Cinematic, premium, athletic. Think a Nike campaign meets a museum exhibit. The whole site tells one story:
a beloved gym waiting to be lit. Visitors should be impressed in the first 3 seconds.

## Color tokens
| Token | Hex | Use |
|---|---|---|
| night | #0A0F1C | main dark background |
| court | #121A2B | cards / raised surfaces on dark |
| line | #1F2A40 | borders on dark |
| gold | #F5B700 | primary accent, CTAs, progress, focus ring |
| glow | #FFE8A3 | warm light glows, highlights |
| chalk | #F4F1EA | light sections (with night text) |
| haiti-blue | #00209F | rare accent only |
| haiti-red | #D21034 | rare accent only (also errors) |
All text meets WCAG AA contrast. A department's `color_accent` may tint underlines/glows on its own page only; gold stays primary.

## Typography
- Display: **Barlow Condensed** 700/800, UPPERCASE, tight tracking, very large (hero up to `clamp(3rem, 9vw, 8rem)`).
- Body/UI: **Inter**. Fluid scale with `clamp()`. Load via `next/font` (no layout shift).

## Visual language
- Full-bleed photography with dark gradient overlays; generous whitespace; thin gold rule lines;
  big stat numbers; `rounded-2xl` cards; subtle film-grain on dark sections; soft golden glow on primary buttons.
- Sections alternate night / chalk for rhythm. Eyebrow label (small, gold, tracked) above every section title.
- Buttons: primary = gold bg + night text + glow on hover; secondary = gold outline; ghost.
- Icons: lucide-react, 1.5 stroke.

## Motion
- Framer Motion: scroll reveals (fade + 20px rise, 0.5s, ease-out), staggered cards, count-up numbers.
- Always respect `prefers-reduced-motion`. No heavy parallax on mobile. 60fps or don't ship it.

## Media and performance
- `next/image` with correct `sizes`; uploads are pre-resized to WebP (max 2000px + 400px thumbnail) with blur placeholders.
- Hero video: short compressed MP4 (target < 8 MB) + poster. Never autoplay on mobile, small screens or
  `navigator.connection.saveData`; show poster + play button instead. Long videos: YouTube embeds (lite/facade).
- Lighthouse mobile ≥ 90 performance on key pages. Tap targets ≥ 44px. Works perfectly at 360px wide.

## Admin UI
Same palette, cleaner "product" feel: light/dark toggle, collapsible sidebar (drawer on mobile), Inter only,
dense readable tables, shadcn/ui components. Polished, never generic.
 