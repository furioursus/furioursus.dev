# Collage elements

Hand-made marks layered over live text: pen underlines, rules, dividers and a nav circle; masking tape on post covers; torn paper scraps for notes and pinned posts; scissor-cut edges on photos; and a worn-ink speckle on titles. The text stays real HTML and every mark is a pseudo-element or a mask, so nothing here changes markup semantics or needs alt text. The rules are in `src/styles/components/collage.css`, the 16 images (153 KB in total) in `src/assets/collage/`.

This is the print treatment that replaced the jitter and riso effects; see [Theming](./theming.md#print-effects-removed). It sits on top of the baked paper and dot texture and doesn't touch it.

Two kinds of piece behave differently, and it decides what you can change from CSS:

- **Masks** (every pen mark, the torn edge, the photo cuts, the worn ink): the image supplies only alpha and the color is a `background-color`, so they follow the theme tokens.
- **Photographs** (tape, paperclip): fixed colors, set as a `background-image`.

## Pen underline

`.pen-underline` and `.post-prose h2` get an `::after` whose shape is a pen stroke used as a `mask` and whose color is a plain `background-color`. That's why it follows the theme: the color is `--color-accent`, and the image only supplies alpha.

- `PageTitle.astro` adds `.pen-underline` to its `h1`. Add the class to anything else that should be underlined.
- Post `h2`s cycle through the three strokes with `:nth-of-type(3n + …)`. This counts `h2` siblings inside `.post-prose`, which includes the Webmentions heading.

| Property       | Default                    | What it does                                                     |
| -------------- | -------------------------- | ---------------------------------------------------------------- |
| `--pen-color`  | `var(--color-accent)`      | ink color                                                        |
| `--pen-mark`   | `underline-1.webp`         | which stroke                                                     |
| `--pen-width`  | `11em` (`7em` on `.title`) | cap on the stroke's length; it never exceeds the heading's width |
| `--pen-height` | `0.32em`                   | stroke thickness; the mask stretches to fit                      |
| `--pen-rotate` | `-0.6deg`                  | tilt                                                             |

**Footgun:** the mask is sized `100% 100%`, so a stroke's aspect ratio comes from `--pen-width` and `--pen-height`, not from the file. Swapping `--pen-mark` for a taller scribble without raising `--pen-height` squashes it flat.

## Pen rules, dividers and the nav circle

- **Rules.** `.post-meta` and `.post-prose` used to have a `2px solid` top border; each now draws a pen line with `::before` in `--color-ink`. `.pen-rule` does the same for any other element. `--pen-rule-height` (default `0.4rem`) and `--pen-rule-color` adjust it. The prose rule is mirrored with `scale: -1 1` so the two don't match.
- **Divider.** `.prose hr` is a coil in `--color-accent`, 1.4em tall and at most 12em wide.
- **Blockquote.** `.prose blockquote::before` is a vertical pen stroke in `--color-accent`, replacing the left border.
- **Nav circle.** `#navigation-menu a[aria-current="page"]::after` circles the current section from 40rem up. `aria-current` is an exact path match in `Header.astro`, so it shows on `/notes/` but not on a single note.

**Footgun:** `prose` styles live in Tailwind's utilities layer and beat anything in `collage.css`, which is in the components layer. That's why the old `hr` and blockquote borders are zeroed in `tailwind.config.ts` (`borderTopWidth: "0"`, `borderLeftWidth: "0"`) and not here. Restoring either value there brings back a straight line next to the pen one.

## Paper scraps

`.scrap` turns a box into a slightly rotated piece of paper with a torn bottom edge. Note previews (`Note.astro` with `isPreview`) and the Pinned Posts section use it; `.paperclipped` adds the metal paperclip on the pinned section.

The paper is a `::before` behind the content, masked with two layers: a solid block for the body and `torn-edge-1.webp` stretched across the bottom `--scrap-tear`. It overhangs the box by that amount, so the tear never eats into the padding.

| Property         | Default                                    | What it does                           |
| ---------------- | ------------------------------------------ | -------------------------------------- |
| `--scrap-rotate` | `-0.4deg`; seeded per note, -0.8 to 0.8deg | tilt of the whole scrap, text included |
| `--scrap-flip`   | `1`; seeded per note to `1` or `-1`        | mirrors the tear                       |
| `--scrap-tear`   | `0.9rem`                                   | depth of the torn edge                 |
| `--scrap-color`  | 8% `--color-ink`                           | paper color                            |

**Footgun:** `.scrap` sets `isolation: isolate` so its `z-index: -1` paper stays inside it. Without that the paper drops behind the page background and disappears.

**Footgun:** a `filter: drop-shadow()` on the paper does nothing, because filters are applied before masks and the shadow gets masked away with everything else.

## Cut photos

Photos lose their rounded corners and get a hand-scissored outline: slightly wavy edges that aren't quite square. Three silhouettes (`cut-1.webp` to `cut-3.webp`) are stretched over the thumbnail as a mask at `100% 100%`, so one file fits any aspect ratio.

- **Where:** post covers (`.post-cover`), images inside `.post-prose`, and any `LightboxImage` given `class="cut"` (the about photo). Record sleeves and MTG cards aren't included.
- **Which cut:** `--cut` picks the file. Covers take it from the same `.tape-N` class the tape uses, prose images cycle with `:nth-of-type`, and `.cut` uses the second.
- **Full size is untouched:** the mask is on `.lightbox-trigger img` only, so the dialog shows the whole photo.

**Footgun:** a mask whose image fails to load hides the element completely, so a wrong `--cut` path makes the photo vanish with no error on the page. The dev server also has to be restarted after adding a new file here; it leaves a `url()` unresolved if the file didn't exist when the stylesheet was first processed.

## Worn ink

`.worn-ink` masks text with a sparse speckle (`worn-ink.webp`, tiled at 25rem) so large type looks printed and slightly worn. `PageTitle.astro` and the post hero in `Masthead.astro` wrap their text in `<span class="worn-ink">`.

The class is on an inner span, not the heading, on purpose: a mask clips to its element's border box, so masking the `h1` itself would cut off the pen underline that hangs below it. The span's padding and matching negative margin keep descenders inside the masked box without moving the text.

The tile is shown at its native size. Scaling it down in CSS averages the specks away to nothing, so change the density in the script (`dropout`), not with `mask-size`.

## Tape

`.taped` puts a strip of tape on each top corner of the element with `::before` and `::after`. `Masthead.astro` wraps the post cover in `<div class="post-cover taped tape-N">`.

Each post gets its own arrangement without anyone placing it: `Masthead.astro` hashes the post `id` into a seed, picks one of three strip pairings (`.tape-1` to `.tape-3`) and writes the angles and offsets as inline custom properties. The same post always gets the same tape.

| Property                             | Default                               | What it does                           |
| ------------------------------------ | ------------------------------------- | -------------------------------------- |
| `--tape-width`                       | `clamp(4.5rem, 14vw, 7.5rem)`         | strip length                           |
| `--tape-a`, `--tape-b`               | set by `.tape-N`                      | left and right strip images            |
| `--tape-a-rotate`, `--tape-b-rotate` | seeded, -32 to -14deg and 12 to 30deg | strip angles                           |
| `--tape-a-x`, `--tape-b-x`           | seeded, -2 to -0.75rem                | how far each strip hangs past the edge |

**Footgun:** the strips hang outside the box, so a `.taped` element inside anything with `overflow: hidden` or `clip` loses them. The cover works because the wrapper, not the lightbox trigger, carries the class.

The strips are photographs, so unlike the pen strokes they can't be recolored from CSS. Masking tape reads clearly on the dark theme and is low-contrast on the light paper.

## Adding or changing a piece

The source files are Indieground packs on the external `Ayanami` volume (`/Volumes/Ayanami/Graphics & Resources`), which the build never reads. `scripts/collage-assets.mjs` trims each source, resizes it and writes a WebP into `src/assets/collage/`, and those small copies are what's committed.

```bash
node scripts/collage-assets.mjs          # dry run: lists sizes
node scripts/collage-assets.mjs --write  # saves the files
```

To add a piece, add a row to the script's `pieces` list, run it with `--write`, then reference the new file from `collage.css`. The row's options:

- `mask: true` for line art used as a mask, which keeps only a clean alpha channel.
- `rotate: 90` to turn a horizontal stroke into a vertical one; `width` is then the output height.
- `silhouette: true` to keep only a piece's outline, squashed to a square, for use as a stretched photo mask.
- `tornEdge: true` to keep only the alpha of a scrap's torn bottom, from the last fully covered row down.
- `lumaToAlpha: true` with `dropout` (0 to 1) to turn a light texture with dark specks into a mostly opaque mask; `dropout` is the share of pixels that lose opacity.

`_Asset Index/index.html` on the volume is a searchable catalog of everything available.
