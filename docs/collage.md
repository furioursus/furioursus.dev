# Collage elements

Hand-made marks layered over live text: a pen underline under page titles and post `h2`s, and masking tape on a post's cover image. The text stays real HTML and every mark is a pseudo-element, so nothing here changes markup semantics or needs alt text. The rules are in `src/styles/components/collage.css`, the six images in `src/assets/collage/`.

This is the print treatment that replaced the jitter and riso effects; see [Theming](./theming.md#print-effects-removed). It sits on top of the baked paper and dot texture and doesn't touch it.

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

To add a piece, add a row to the script's `pieces` list (`mask: true` for line art that will be used as a mask, which keeps only a clean alpha channel), run it with `--write`, then reference the new file from `collage.css`. `_Asset Index/index.html` on the volume is a searchable catalog of everything available.
