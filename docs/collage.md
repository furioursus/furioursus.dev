# Collage elements

Hand-made pieces layered over live text: pen marks, tape, torn paper scraps, scissor-cut photo edges, photocopied cutouts, ransom-note titles, paper stickers, four pop-out cutouts, label-maker tag strips and the 404 page's collage scene. The text stays real HTML; every piece is a pseudo-element, a mask or a decorative image with empty alt text, so nothing here changes what the page says. The rules are in `src/styles/components/collage.css`, the 136 shipped images (about 1.89 MB in total; a page loads only the ransom letters it spells, and the twelve 404 scene pieces load only on the 404) in `src/assets/collage/`.

This is the print treatment that replaced the jitter and riso effects; see [Theming](./theming.md#print-effects-removed). It sits on top of the baked paper and dot texture and doesn't touch it.

Paper and shadows are shared tokens at the top of `collage.css`: `--paper` and `--paper-ink` match the off-white and toner baked into the photocopied images, `--paper-shadow` is the hard one-pixel shadow under cut paper, and `--tape-shadow` the soft one under tape and the paperclip. Use them for any new piece so everything reads as the same stock.

Three kinds of piece behave differently, and it decides what you can change from CSS:

- **Masks** (every pen mark, the torn edge, the photo cuts): the image supplies only alpha and the color is a `background-color`, so they follow the theme tokens.
- **Photographs** (tape, paperclip): fixed colors, set as a `background-image`.
- **Photocopied cutouts, letters and stickers** (`cutouts/`, `letters/`, `stickers/`): fixed toner-on-paper images. Their look is baked by the script, so changing it means rebuilding the file; see [The photocopy step](#the-photocopy-step).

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

`.scrap` turns a box into a slightly rotated piece of opaque cream paper with a torn bottom edge. Note previews on the notes index (`Note.astro` with `isPreview`), the single note sheet, the about board, the Pinned Posts section, the blog index's Tags sidebar and the homepage's social row use it; `.paperclipped` adds the metal paperclip on the pinned section.

The paper is a `::before` behind the content, masked with two layers: a solid block for the body and `torn-edge-1.webp` stretched across the bottom `--scrap-tear`. It overhangs the box by that amount, so the tear never eats into the padding.

**The paper is the same in both themes.** Its background is `--paper` with `paper-1.webp` over it: a mid-gray paper grain, repeated at `20rem` and blended with `background-blend-mode: soft-light` so it only nudges the color lighter and darker. Because the sheet stays cream on a dark page, `.scrap` pins the light theme's text tokens (`--color-ink`, `--color-ink-2`, `--color-muted`, `--color-heading`, `--color-accent`, `--color-link`, `--color-highlight`, `--color-border`) and sets `color`, so everything on it is dark ink in dark mode too.

**Footgun:** those pinned values are copies of the light-theme block in `@furioursus/ui`'s `tokens.css`. If the package's light colors change, update `.scrap` to match, or scraps drift from the rest of the light theme.

**Footgun:** a color token `.scrap` doesn't pin still follows the page theme. Anything new placed on a scrap that uses another token needs it added to the list, or it turns light-on-cream in dark mode.

`Note.astro` takes `paper={false}` to list a preview with no scrap behind it; the homepage's Notes list does this.

| Property         | Default                                    | What it does                           |
| ---------------- | ------------------------------------------ | -------------------------------------- |
| `--scrap-rotate` | `-0.4deg`; seeded per note, -0.8 to 0.8deg | tilt of the whole scrap, text included |
| `--scrap-flip`   | `1`; seeded per note to `1` or `-1`        | mirrors the tear                       |
| `--scrap-tear`   | `0.9rem`                                   | depth of the torn edge                 |
| `--scrap-color`  | `--paper`                                  | paper color under the grain            |

**Footgun:** `.scrap` sets `isolation: isolate` so its `z-index: -1` paper stays inside it. Without that the paper drops behind the page background and disappears.

**Footgun:** a `filter: drop-shadow()` on the paper does nothing, because filters are applied before masks and the shadow gets masked away with everything else.

## Cut photos

Photos lose their rounded corners and get a hand-scissored outline: slightly wavy edges that aren't quite square. Three silhouettes (`cut-1.webp` to `cut-3.webp`) are stretched over the thumbnail as a mask at `100% 100%`, so one file fits any aspect ratio.

- **Where:** post covers (`.post-cover`), images inside `.post-prose`, and any `LightboxImage` given `class="cut"` (nothing uses that at the moment). Record sleeves and MTG cards aren't included.
- **Which cut:** `--cut` picks the file. Covers take it from the same `.tape-N` class the tape uses, prose images cycle with `:nth-of-type`, and `.cut` uses the second.
- **Full size is untouched:** the mask is on `.lightbox-trigger img` only, so the dialog shows the whole photo.

**Footgun:** a mask whose image fails to load hides the element completely, so a wrong `--cut` path makes the photo vanish with no error on the page. The dev server also has to be restarted after adding a new file here; it leaves a `url()` unresolved if the file didn't exist when the stylesheet was first processed.

## Cutouts

Photocopied cutouts are plain `<Image>` elements with `alt=""` and the `.cutout` class, which adds a hard one-pixel paper shadow and reads `--cutout-rotate`. Where one goes decides which second class it gets:

| Class             | Where it puts the cutout                                    | Used for                                           |
| ----------------- | ----------------------------------------------------------- | -------------------------------------------------- |
| `.scrap-cutout`   | hanging off a scrap's corner (top-right by default)         | the about page's hobby images and photos           |
| `.scrap-rider`    | lying along a scrap's top edge                              | the N train                                        |
| `.snapshot-charm` | off the snapshot's bottom-left corner                       | the padlock                                        |
| `.cutout-wave`    | inline at 1.25em tall; 8.5rem in the gutter at 68.75rem+    | the hand in the homepage greeting                  |
| `.cutout-pop`     | fixed to a viewport edge, hidden until triggered            | the statue and the cats; see [Pop-outs](#pop-outs) |
| `.cutout-swing`   | fixed to a bottom corner, swung out of view until triggered | Christopher and Nahi; see [Swing-ins](#swing-ins)  |

`.scrap-cutout` takes `--cutout-width`, `--cutout-top`, `--cutout-right`, `--cutout-bottom`, `--cutout-left` and `--cutout-rotate`, set inline on the image. To pin one to another corner, set the opposite side to `auto`: Dante uses `--cutout-left` with `--cutout-right: auto`, Tybalt `--cutout-bottom` with `--cutout-top: auto`, and the Magic cards sit on the left. `.scrap-rider` takes `--rider-width`, `--rider-left`, `--rider-sink` and `--rider-tilt`; the train's tilt is `14.4deg`, the slope of its underside in the photo, so its wheel line lies flat on the edge.

**Footgun:** the scrap reserves space beside a corner cutout with `padding-inline-end: calc(var(--cutout-width, 5rem) - 0.5rem)`, and it reads `--cutout-width` from the **scrap**, not the image. A cutout that sits wholly above the scrap doesn't need that room, so its scrap sets `--cutout-width: 1.5rem` inline to get the text width back (the Magic and keyboard scraps do this).

Below 40rem a corner cutout is pulled inside the scrap's left or right edge so it can't hang off-screen, and the reserved space grows to match.

Three other arrangements on the about page:

- **`.clip-stack`** groups pieces into one corner cutout. The agender scrap stacks the "Gender" clipping under `.clip-cross`, a hand-drawn X masked in `--color-accent`, so the X follows the theme.
- **`.clip-pile`** is an in-flow row of clippings at the top of a scrap (GAY NERVOUS PANIC). It never wraps: each `.clip` has a percentage width, so the row shrinks with the scrap instead of breaking onto a second line.
- **`.scrap-banner`** is an in-flow row that pairs a `RansomNote` with a cutout across the top of a scrap: "SQUIRREL!!!" beside the squirrel.

Several pieces animate while their scrap is hovered or holds keyboard focus; see [Hover animations](#hover-animations).

## Hover animations

About-page pieces come alive while their scrap is hovered or holds focus (`.scrap:is(:hover, :focus-within)`), so tapping a link inside a scrap plays it on a phone. Every rule sits in one `@media (prefers-reduced-motion: no-preference)` block, so reduced motion keeps everything still.

| Scrap           | What happens                                               | Hook                                                      |
| --------------- | ---------------------------------------------------------- | --------------------------------------------------------- |
| Vinyl           | the record spins                                           | `.spin-on-hover`                                          |
| Magic cards     | the middle card lifts and grows, the outer two tilt out 5° | `.card-fan` with `.fan-left`, `.fan-center`, `.fan-right` |
| ADHD            | SQUIRREL!!! hops letter by letter, the squirrel twitches   | `.scrap-banner`                                           |
| Agender         | the pink X wipes back on over "Gender"                     | `.clip-cross`                                             |
| Bisexual        | GAY pops once, NERVOUS trembles, PANIC shakes              | `.clip-gay`, `.clip-nervous`, `.clip-panic`               |
| Spouse and cats | Dante and Tybalt bob out of step                           | `.cat-bob`, `.cat-bob-late`                               |
| Public transit  | the train rocks on its far end, its vanishing point        | `.rider-wiggle`                                           |

- **The Magic cards are three images** cut from one photo on full-size transparent canvases (`keepCanvas: true` in the script), so stacked at `inset: 0` they rebuild the original fan. Each outer card was cut along the middle card's edge, so a wide spread shows a straight cut; 5° keeps it hidden.
- **The X redraws with `clip-path`,** an `inset()` that opens from left to right. Keep the X to a single mask layer: stacking a second layer with `mask-composite: intersect` paints solid pink bars down both sides on phones, where the `contain`-sized X leaves the box empty.
- **Ransom letters carry their position** as `--i`, which staggers the hop at 55ms a letter.
- **Looping sways use `alternate`** between two keyframes with a negative delay of half the duration, so they start mid-swing and only ease at the ends. A loop that returns to its start value eases to a stop there on every cycle, which read as a pause.
- **The train's wiggle is on an inner image.** The `.scrap-rider` wrapper holds the static 14.4° tilt around its front wheels, and `.rider-wiggle` rotates around `99% 55%`, its tail.

**Footgun:** these animate `transform`, `translate` or `rotate` on elements that must not also transition a different one of those properties, or Chrome stops repainting them; see [the Chrome repaint bug](./logo.md#the-chrome-bug-behind-the-track-wrappers). The ransom letters animate `translate` over a `translate` transition, which is the same property and safe.

## Ransom-note titles

`RansomNote.astro` spells a string in cut-out newspaper letters: `<RansomNote text="Posts" />`. It's on every page title (`PageTitle` passes its `text` prop through; pages that build their own `h1` add `.pen-underline` themselves, so every title but the post hero and the homepage greeting is underlined), every post and note title, the homepage Posts and Notes headings, Pinned Posts, the 404's number and the site logo in the header (see [navigation.md](./navigation.md#the-masthead-logo)).

- **Small headings stay typed.** Year headings, the blog sidebar's Tags, Vinyl collection, Listening stats and Webmentions use the regular font; the letters get cramped at those sizes. Titles in lists (post lists, note previews, card names), the homepage greeting and the CV stay typed too.
- **Letters** come from Indieground's free Punk Letters (A to Z and 0 to 9, two styles each) plus four photocopied exclamation marks and two extra U's (`U-03`, `U-04`) from the Word Clippings bonus characters. The extra U's are there so the three in the site logo all differ. They're generated at 168px tall into `src/assets/collage/letters/` as `<glyph>-<variant>.webp`; `names` in the component maps a character to its file name (`!` to `exclamation`).
- **Choice is seeded from the text,** so a title looks the same on every build. A repeated character cycles through its styles, so the two S's in "Posts" differ.
- **Long titles wrap by word,** never inside one. `--letter-height` sets the size (default `1.2em`; `1.05em` on post heroes).
- **Letters load eagerly.** Astro's `<Image>` defaults to `loading="lazy"`, which made titles paint late; `RansomNote`, the stickers, the greeting hand and the four pop-outs set `loading="eager"`. The pop-outs need it most: they sit off-screen, so a lazy one would slide in blank.
- **A character with no letter** (punctuation other than `!`) falls back to typed text on a small paper slip.

The images are `aria-hidden` and the text sits beside them in a visually hidden span, so a heading's accessible name, Pagefind's index and the browser's find all still see the plain title. Inside a link, hovering straightens the letters.

## The about page board

`about/index.astro` lays its facts out as masonry: `.scrap-board` is a CSS multi-column container (one column, two from 40rem, three from 64rem) holding the snapshot and a `<ul class="scrap-wall">` whose items are scraps.

- **The photo is first in the markup and top-right on screen.** The board sets `direction: rtl`, which makes the columns fill from the right; each child resets to `ltr`. So the reading order of the facts also runs right to left by column.
- **`.scrap-wall` is `display: contents`,** so the list items flow in the board's columns alongside the snapshot while staying one list.
- **Each scrap is a `div.scrap` inside its `<li>`.** Rotation and the left, center or right placement come from `:nth-child` rules on the `<li>`.

**Footgun:** the `<li>` must stay `display: inline-block; width: 100%`. With the scraps as plain blocks and `break-inside: avoid`, the browser balanced the columns badly and left one nearly empty; an inline-block is treated as a single unbreakable unit and balances properly.

**On large screens the board breaks out and scales up.** The about page uses the layout's `rail` mode, with the title, subnav and intro wrapped in `.shell-body` and the board as a sibling carrying `.scrap-board-wide`. From 68.75rem that class spans the full page grid (`grid-column: 1 / -1`) and applies `zoom` (1.3, then 1.45 from 80rem and 1.6 from 90rem), which enlarges text, scraps, cutouts and gaps together and still affects layout. Scrap text there is a fixed `0.875rem` (about 22px on screen at 1.6× zoom) instead of the fluid `text-read` size the wall sets, so a line holds four to six words; padding grows to `1rem 1.25rem`.

**Footgun:** don't let the wide board's scrap text inherit `text-read` or scale in `em`. Zoom multiplies it, and at 1.6× the columns only fit two words a line.

**Footgun:** `zoom` is why the cutouts' inline `rem` values don't need per-breakpoint versions. Scaling with `transform` would leave the layout box at its old size, and scaling with `font-size` wouldn't touch the `rem` offsets.

`.snapshot` is the taped photo: an off-white border, one strip of tape, a 2° tilt (`--snapshot-rotate`) and a `.hand.snapshot-caption` line underneath.

## The 404 scene

`src/pages/404.astro` shows one composed collage: a man seen from behind on a road, three road signs, a pointing hand, a globe, an eyeball and four word clippings. It's twelve separate photocopied images from `src/assets/collage/scene-404/`, absolutely positioned inside `.scene-404`, a 4:3 box that is `aria-hidden`.

Every piece is one row in the `pieces` array at the top of the page:

```ts
{ src: deadEnd, w: 19, x: 15, y: 35, r: -6 },
```

| Key     | Meaning                                                                  |
| ------- | ------------------------------------------------------------------------ |
| `w`     | width, as a percentage of the scene's width                              |
| `x`     | left edge, as a percentage of the scene's width                          |
| `y`     | top edge, as a percentage of the scene's **height**                      |
| `r`     | rotation in degrees                                                      |
| `flip`  | `true` mirrors the piece (the hand, so it points at the road)            |
| `class` | an extra class; the eyeball takes `.scene-eye`                           |
| `base`  | `true` keeps the piece in place from the start instead of dropping it in |

To move a sign, change its `x` and `y`. Because everything is a percentage, the whole scene scales as one picture from phone to desktop and a move never needs a breakpoint.

- **Stacking is array order.** Later rows sit on top. The road is first so everything is pasted over it, and the man is last so he stands in front of the hand and the globe.
- **The road is taller than the box on purpose** (`y: -5`), so it pokes out above the clippings; `.scene-404`'s top margin makes room for it under the title.
- **Drop-in.** The road and the man are `base` pieces. Every other piece gets `.scene-drop` and an index in `--i`, and falls in with the `scene-drop` keyframes: it starts at 3.2 times its size, accelerates down, squashes to 0.94 and settles. The first lands 0.35s after load and the rest follow 0.13s apart, in array order. Under `prefers-reduced-motion: reduce` nothing animates and every piece is simply in place.
- The eyeball turns back and forth with the `eye-search` keyframes once it has landed, also only under `prefers-reduced-motion: no-preference`.
- The "last seen:" line under the scene is filled with `location.pathname` by a one-line inline script; without JavaScript it reads "somewhere around here".

**Footgun:** `scene-drop` animates `transform`, while a piece's resting tilt and mirror use the separate `rotate` and `scale` properties. Keep it that way: animating `rotate` or `scale` in the drop would overwrite the tilt and un-mirror the hand mid-fall.

**Footgun:** a piece's `w` can outgrow its file. Each image is built at about twice its displayed width for a 768px scene (the road at 760px for `w: 54`). If you make a piece much wider, raise its `width` in `scripts/collage-assets.mjs` and rebuild, or it goes soft on high-density screens.

## Pop-outs

A `.cutout-pop` is fixed to the right edge of the viewport and translated out of view. Hovering or pressing a matching `PopTrigger` slides it in with a little overshoot; `.cutout-pop-left` does the same from the left edge. The homepage has two: "New York City" brings the Statue of Liberty in from the left, and "Dante and Tybalt" brings the napping cats in from the right.

```astro
<Image
	src={statueOfLiberty}
	alt=""
	class="cutout cutout-pop cutout-pop-left"
	data-pop="city"
/>
<PopTrigger pop="city">New York City</PopTrigger>
```

The pair is matched by `data-pop`, and the cutout must be a direct child of an element that contains the trigger, because the rule is `:has(.pop-trigger[data-pop="city"]:hover) > .cutout-pop[data-pop="city"]`. `--pop-width`, `--pop-top`, `--pop-shown` (how far in it comes) and `--pop-lean` tune each one.

**Footgun:** each `data-pop` name needs its own selector in `collage.css`. A new name with no selector does nothing, silently.

**Footgun:** `PopTrigger.astro` keeps its `<span>` on one line under a `prettier-ignore` comment. Letting the formatter break it adds whitespace inside the span, which shows up as a space before the following period and an underline that runs past the words.

There is no hover on touch screens, so a pop-out there depends on a tap. With reduced motion it appears and disappears without sliding.

### Swing-ins

A `.cutout-swing` is the same idea from a bottom corner: it is fixed to the bottom-left of the viewport, rotated 100° around that corner so it lies off-screen, and swings upright when its `PopTrigger` is hovered or pressed. `.cutout-swing-right` mirrors it to the bottom-right. The homepage intro has two: "Christopher" (`data-pop="me"`) swings in on the left and "Nahi" (`data-pop="nahi"`) on the right.

```astro
<Image
	src={nahi}
	loading="eager"
	alt=""
	class="cutout cutout-swing cutout-swing-right"
	data-pop="nahi"
	style={{ "--swing-lean": "-5deg" }}
/>
<PopTrigger pop="nahi">Nahi</PopTrigger>
```

`--swing-width`, `--swing-bottom`, `--swing-inset` (distance from the side edge) and `--swing-lean` (the resting angle; negative on the right so it leans in) tune each one. The same rules as the slide-in pop-outs apply: the cutout must be a direct child of an element containing the trigger, and each `data-pop` name needs its own selector in `collage.css`.

**Footgun:** the swing is a transition on `rotate`, so don't add a `transform` animation to the same element; Chrome stops repainting it. Put any wobble on a wrapper instead.

On a phone the shown cutout covers part of the page under it until the name is released.

## Title cutouts

Three pages put a cutout to the right of their title: the label maker on Tags, a turntable on Music and a card fan on MTG Collection. Music and MTG wrap `<PageTitle>` and the piece in `<div class="title-row">`, a flex row that bottom-aligns the two; the piece is a `.title-piece`, `aria-hidden`, with eager images.

- **`.turntable`** (Music) is the photocopied turntable with the vinyl cutout laid on its platter as `.turntable-record`. The record's `top: 9.4%`, `left: 9%` and `width: 62%` were measured off the turntable image, so they change if that image is re-cut. Hovering the turntable spins the record with the `record-spin` keyframes.
- **`.title-fan`** (MTG) reuses the three `.fan-card` images and spreads them on hover with the same offsets as the about page scrap.

**Footgun:** below 40rem `.title-fan` is absolutely positioned at the top right of the row, beside the title's first line. In the flex row "COLLECTION" fills a phone's width and pushes the fan off the right edge. A page with a long one-word title needs the same treatment for its piece.

The turntable is taller than a title, so the Music title sits lower than on other pages.

## Label strips

The tags page (`src/pages/tags/index.astro`) lists every tag as an embossed label-maker strip: `<a class="label-strip">` inside `<ul class="label-board">`, a wrapping flex row. The strips are CSS only, with no image: `--paper-ink` tape, `--paper` capitals, a gloss gradient and a two-way `text-shadow` for the raised letters. The corners are square, like cut tape. They stay black on both themes, like a real label; a 1px light ring keeps them off the dark background, and the gloss drops from 0.16 to 0.07 there (`--label-gloss`) because a lit top edge is far more visible on dark. The page shows no post counts.

Each strip's tilt is `--label-rotate`, -2.5 to 2.5deg, hashed from the tag name in the page's frontmatter, so it doesn't reshuffle between builds. Hover or keyboard focus straightens a strip and scales it to 1.06. Every strip is at least 2.75rem tall for tapping.

`.label-maker`, beside the page title, is the photocopied label maker cutout with a strip of tape coming out of it. The tape is blank in the image: the script paints over the photo's own lettering with `paint`, and `.label-maker-text` lays the word on top as real text, so changing it is an edit to the page.

**Footgun:** `.label-maker-text` is placed by eye on the cutout's tape: `top: 60%`, `left: 5%`, `rotate: -8.3deg`, and a `font-size` in `cqw` so it scales with the cutout (`.label-maker` is the size container). Re-cutting the photo with a different `polygon` changes the trimmed box and moves the tape, so those numbers need re-measuring.

## Stickers

`SocialList.astro` renders each social link as a paper sticker: a 44px square image of the icon in toner on a white, hand-cut square, tilted by `:nth-child` and straightening and growing on hover or keyboard focus. The link's accessible name is still its visually hidden text, and `rel` is unchanged.

The script draws each one from the icon data the site already has (`@iconify-json/mdi`, or an SVG in `src/assets/icons/`), cuts a slightly irregular square around it and photocopies it. Adding a link is one `sticker` row in the script and one entry in `SocialList.astro`.

Because the stickers are images, they can't take the text color; the hover cue is the movement, not a color change.

The stickers are white (`paper: [255, 255, 255]` in the script's `STICKER` block) rather than the photocopy step's cream, so they stand off the cream scrap behind them. On the homepage the row sits on its own small scrap: `<div class="scrap social-scrap">` around `<SocialList />`, sized to its content and bleeding slightly past the text column.

### The greeting hand

From 68.75rem the waving hand leaves the greeting's title row: `.greeting .wave-button` is absolutely positioned in the left gutter and the image grows to 8.5rem tall, tilted -9deg. Below that there's no gutter, so it stays inline at 1.25em. The tilt is on the image and the hover wobble on the button, so the two transforms don't fight.

## Handwriting

`.hand` sets Reenie Beanie, registered in `astro.config.ts` as `--font-hand` and self-hosted through Fontsource like the other two families. The snapshot caption is its only use. It keeps handwritten notes as editable text; a scan of real handwriting would replace it with an image.

## Tape

`.taped` puts a strip of tape across each top corner of the element with `::before` and `::after`. Each strip is centered on its corner and laid diagonally over it, so it crosses both the top edge and the side edge and reads as holding the piece up. Three things use it: the post cover (`Masthead.astro` wraps it in `<div class="post-cover taped tape-N">`), the blog index thumbnails and the single note sheet.

Each piece gets its own arrangement without anyone placing it: the component hashes the post or note `id` into a seed, picks one of three strip pairings (`.tape-1` to `.tape-3`) and writes the angles as inline custom properties. The same piece always gets the same tape.

| Property                             | Default                               | What it does                                                     |
| ------------------------------------ | ------------------------------------- | ---------------------------------------------------------------- |
| `--tape-width`                       | `clamp(4.5rem, 14vw, 7.5rem)`         | strip length                                                     |
| `--tape-a`, `--tape-b`               | set by `.tape-N`                      | left and right strip images                                      |
| `--tape-a-rotate`, `--tape-b-rotate` | seeded, -53 to -37deg and 37 to 53deg | strip angles                                                     |
| `--tape-a-inset`, `--tape-b-inset`   | `0.3rem`; seeded on covers            | how far inside the corner each strip's center sits, on both axes |

**Footgun:** keep the angles near 45deg and the inset small. A shallow strip, or one centered away from the corner, lies along one edge only and stops looking like it holds anything.

**Footgun:** the strips hang outside the box, so a `.taped` element inside anything with `overflow: hidden` or `clip` loses them. The cover works because the wrapper, not the lightbox trigger, carries the class.

### The single note sheet

A note's own page (`Note.astro` without `isPreview`) is one taped sheet: `<div class="note-sheet taped tape-N">` around the `.scrap` article. Two elements are needed because `.taped` and `.scrap` both use `::before`. The wrapper carries the seeded tilt (`--sheet-rotate`, -0.9 to 0.9deg) and the tape; the article sets `--scrap-rotate: 0deg` so the paper doesn't tilt twice. `.note-sheet` shortens the strips on narrow screens (`--tape-width: clamp(3rem, 12vw, 7.5rem)`) so the screen edge doesn't cut them. For a preview the same wrapper is `display: contents` and does nothing.

### Post cards on the blog index

`PostCard.astro` is the blog index's entry: a taped, scissor-cut cover thumbnail beside the date, title and a two-line clip of the description. Only `src/pages/blog/[...page].astro` uses it; the homepage, tag pages and Pinned Posts keep the compact `PostPreview` list.

The thumbnail is `<a class="post-thumb taped tape-N">` around a 288 by 216 cover crop. It hashes the post `id` the same way `Masthead.astro` does, so `.tape-N` picks both the strip pairing and the cut silhouette, and it writes `--thumb-rotate` (-4 to 4deg) and the two strip angles inline. `.post-thumb` shrinks the strips with `--tape-width: 3.25rem` and a `0.15rem` inset. Hovering the card, or focusing its title link, straightens the thumbnail. A post without a cover renders the text alone.

The thumbnail link is `aria-hidden` with `tabindex="-1"` and an empty `alt`: the title is the one link a keyboard or screen reader meets, and the photo is a second way in for a pointer.

The strips are photographs, so unlike the pen strokes they can't be recolored from CSS. Masking tape reads clearly on the dark theme and is low-contrast on the light paper.

## Adding or changing a piece

`scripts/collage-assets.mjs` builds every image in `src/assets/collage/` from a source file and writes a small WebP, and those copies are what's committed. Sources come from two places:

- **Indieground packs** on the external `Ayanami` volume (`/Volumes/Ayanami/Graphics & Resources`), which the build never reads. `_Asset Index/index.html` there is a searchable catalog.
- **`src/assets/collage/sources/`**, for photos that aren't from a pack: the two cats, the napping photo, the two photos of Christopher with Aditya and with Nahi, the solo photos of Christopher and of Nahi, the Magic cards, the printer, the N train and the squirrel. These are committed so the cutouts can be rebuilt, but nothing imports them, so they aren't served.

```bash
node scripts/collage-assets.mjs          # dry run: lists sizes
node scripts/collage-assets.mjs --write  # saves the files
```

To add a piece, add a row to the script's `pieces` list, run it with `--write`, then reference the new file. The row's options:

- `mask: true` for line art used as a mask, which keeps only a clean alpha channel.
- `rotate: 90` to turn a horizontal stroke into a vertical one; `width` is then the output height.
- `silhouette: true` to keep only a piece's outline, squashed to a square, for use as a stretched photo mask.
- `tornEdge: true` to keep only the alpha of a scrap's torn bottom, from the last fully covered row down.
- `local: true` to read `from` relative to the repo instead of the volume.
- `polygon: [[x, y], …]` to cut a shape out of a photo with no transparency. Points are fractions of the upright image, and straight segments between them give the hand-scissored look.
- `paint: [{ color, points }]`, with `polygon`, to fill shapes with a flat color before the cut. Points are fractions like `polygon`'s. The label maker uses it to blank the lettering on its tape.
- `sticker: "mdi:github"` (or a path to an SVG) to draw an icon sticker instead of reading a source image.
- `grain: "<path on the volume>"` to build a tileable paper grain instead: a square crop in grayscale, leveled to mid-gray (mean 128, so it's neutral under `soft-light`), then mirrored into a 2×2 sheet so the edges meet. `paper-1.webp` is the only one.
- `photocopy: true`, or an object of overrides, to run the result through the photocopy step.

### The photocopy step

`photocopy()` turns a cutout into toner on paper: it boosts edges, adds grain, pushes every pixel to toner or paper through a soft threshold, then adds patchy dropouts in solid blacks, a few specks and faint vertical streaks. Defaults are in the `PHOTOCOPY` block at the top of the loop, and any piece can override them.

| Setting                  | Default               | What it does                                                                          |
| ------------------------ | --------------------- | ------------------------------------------------------------------------------------- |
| `ink`                    | `0.45`                | share of the image that should end up toner; the threshold is set per image to hit it |
| `threshold`              | unset                 | a fixed threshold (0 to 1) that replaces `ink`; needed for flat art like stickers     |
| `local`, `localSize`     | `0`, `24`             | how much each area is judged against its own surroundings, and how wide those are     |
| `softness`               | `0.1`                 | width of the gray band around the threshold                                           |
| `edge`                   | `1.2`                 | edge boost                                                                            |
| `grain`, `grainSize`     | `0.16`, `1.1`         | toner grain strength and blob size                                                    |
| `dropout`, `dropoutSize` | `0.3`, `9`            | patchy lightening in solid toner                                                      |
| `specks`, `streaks`      | `0.0015`, `3`         | stray dots and drum streaks                                                           |
| `toner`, `paper`         | near-black, off-white | the two colors                                                                        |

- **`ink` is why dark subjects keep their detail.** A fixed threshold turned Dante, a dark tabby, into a solid shape; aiming for a share of ink adapts to each photo. The vinyl record sets `ink: 0.8` to stay mostly black.
- **`local` is for a photo with a very light and a very dark subject together.** The napping photo uses `local: 0.7`; without it pale Tybalt came out blank white beside Dante.
- **The step is seeded from the output file name,** so rebuilding gives byte-identical files and a rebuild with no changes leaves git clean.

**Footgun:** `blurred()` forces its output to one channel and throws if the length is wrong. Sharp hands a one-channel raw image back as three channels after a blur, and reading that as one channel produced horizontal banding across every cutout.

### Seeing a rebuilt image in dev

Astro's dev server serves images through `/_image` with a one-year `Cache-Control`, at an address that doesn't change when the file does, so a browser keeps showing the old version through a hard reload. `freshDevImages()` in `astro.config.ts` rewrites that header to `no-cache` in dev only. Production isn't affected: the build gives each image a content-hashed name.

Two related traps:

- A browser that cached an image before that setting existed still has it for a year. Renaming the output file gives it a new address.
- The dev server remembers that a file was missing. If a stylesheet or page referenced a new image before the script wrote it, restart the server.
