# Scroll scrawl (handwriting on scroll)

A hero pins and handwritten words write themselves across it, left to right, as you scroll. Then the heading slides up and off while the scrawl stays. Optionally, images from a blog then follow, either as a **Slow Parade** (a neat line gliding across the screen as you scroll) or a **firework** (a moodboard-style scatter that explodes up from below), before the page moves on.

### Settings
| Setting | What it does |
|---|---|
| `data-font` | Any Google Font by name |
| `data-font-url` | An uploaded font's file link (then `data-font` is just a name) |
| `data-color` | Scrawl colour |
| `data-size` | Size of every line, e.g. `16vw` |
| each `<span>` | One line, written in order. Place with `left`, `top`, angle `--r`, optional `font-size` |

### Image burst (optional, add to the same Code Block)
| Setting | What it does |
|---|---|
| `data-burst` | Blog to pull images from (each post's thumbnail). Leave out for no burst |
| `data-burst-layout` | `slow-parade` (default) or `firework` |
| `data-burst-from` | Firework only: `bottom` = images shoot up from below the screen (default), `centre` = they burst out of a pile in the middle |
| `data-burst-max` / `data-burst-max-mobile` | Number of images (up to 30) |
| `data-burst-size` / `data-burst-size-mobile` | Image width, % of screen width (Slow Parade default 24 / 62, firework 16 / 34) |
| `data-burst-gap` | Slow Parade only: space between images, as a fraction of image width (default 0.15) |
| `data-burst-y` | Slow Parade only: height of the line, % from the top (default 55) |
| `data-burst-wave` | Slow Parade only: gentle up-and-down bob in px (default 0 = straight line) |
| `data-burst-stack` / `data-burst-stack-mobile` | Firework only: Size in the pile before they burst (1.4 = 40% bigger) |
| `data-burst-scale` | Size once landed (1 = normal) |
| `data-burst-spread` | Firework only: How far they fly out (1 = fill the screen) |
| `data-burst-tilt` | How wonky they land, in degrees |
| `data-burst-length` | How long it lasts. Higher = slower. Slow Parade sets this from the number of images if left out |
| `data-burst-link` | `on` = images link to their post (or Source URL) |
| `data-burst-hover` | `on`/`off` lift-and-straighten on hover |
| `data-burst-shadow` | `on`/`off` soft shadow |
| `data-burst-radius` | Corner rounding in px |
| `data-burst-border` | 1px border colour, e.g. `#111111` |
| `data-scrawl-fade` | Scrawl opacity once the burst starts (1 = no fade, 0.4 = faded back) |

### Glide into the next section (optional)
| Setting | What it does |
|---|---|
| `data-glide="on"` | After the zoom, the image stays pinned while the next section (e.g. mini-card bubbles) glides up over it |
| `data-glide-gap` | Gap in px between the zoom headline and the first bubble |
| `data-glide-read` | Once the bubbles pop in, they stay still for this many screens of scrolling before gliding up (default 0.6) |
| `data-glide-hold` | Keep the image pinned longer at the end (screens) |

Speed: `STEP` (per line), `LIFT` (heading slide-off), `HOLD` at the top of the script. The hero must fit within one screen to stay still while writing.

### Install

Paste into **Settings → Developer tools → Code injection → Footer**:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/sq-assets/scroll-scrawl@main/effect.css">
<script src="https://cdn.jsdelivr.net/gh/sq-assets/scroll-scrawl@main/effect.js"></script>
```

After changing a file here, jsDelivr can take up to 12 hours to update the live site. To force it straight away, purge it at https://www.jsdelivr.com/tools/purge

### Code Block

```html
<div class="scrawl"
  data-font="Coo and Miku"
  data-font-url="https://static1.squarespace.com/static/6ad0cd06bdf579679cd29712/t/6ae369a254cf1d5e365c02b1/1793288610581/CooandMiku-Normal.otf"
  data-color="#F2AED1"
  data-size="12vw">
  <span style="left:2%; top:10%; --r:-7deg">a manifesto</span>
  <span style="left:28%; top:36%; --r:-5deg">of ideas</span>
</div>
```

### Saved looks

**Slow Parade:** laptops or cut-outs glide across in a tidy line.
```html
data-burst-layout="slow-parade" data-burst-size="24" data-burst-size-mobile="62" data-burst-gap="0.15" data-burst-y="55" data-burst-wave="0" data-burst-tilt="0" data-scrawl-fade="0.6"
```

**Firework:** a moodboard scatter that explodes up from below. Best for stickers, photos and smaller cut-outs.
```html
data-burst-layout="firework" data-burst-from="bottom" data-burst-max="12" data-burst-size="16" data-burst-size-mobile="34" data-burst-tilt="12" data-burst-spread="1" data-burst-length="1.6" data-scrawl-fade="0.5"
```

Made by [Kill Vanilla Studio](https://www.killvanillastudio.com)
