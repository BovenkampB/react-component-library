# React Component Library

**[Live demo →](https://bovenkampb.github.io/react-component-library/)**

A collection of reusable React components built with **Vite**, **React 19**, **TypeScript**, and **Framer Motion**. Currently focused on scroll-driven parallax and image presentation.

---

## Components

| Component | Description |
|---|---|
| [`ParallaxImage`](#parallaximage) | Multi-layer depth parallax — scroll and/or mouse-driven |
| [`ParallaxHeroBanner`](#parallaxherobanner) | Full-bleed horizontal image pan driven by vertical scroll |
| [`ParallaxGallery`](#parallaxgallery) | Inline gallery with peek effect, progress indicators, and image counter |

---

## Getting Started

### Prerequisites

- Node.js 18+
- React 18+ and Framer Motion 10+ in your consumer project

### Run the demo

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

### Use in another project

**Option A — file path (local development)**

In your other project's `package.json`:
```json
"dependencies": {
  "react-component-library": "file:../reactComponentLibrary"
}
```
Then `npm install` in that project.

**Option B — npm link (live symlink)**

```bash
# In this repo
npm run build:lib
npm link

# In your other project
npm link react-component-library
```

Re-run `npm run build:lib` here whenever you update a component.

**Option C — npm publish**

Remove `"private": true` from `package.json`, then:
```bash
npm run build:lib
npm publish
```

### Import

```tsx
import { ParallaxImage, ParallaxHeroBanner, ParallaxGallery } from 'react-component-library';
import 'react-component-library/dist/react-component-library.css';
```

---

## ParallaxImage

A container that stacks multiple image layers and shifts them at different speeds as the user scrolls or moves their cursor — creating a depth illusion.

```tsx
<ParallaxImage
  layers={[
    { src: '/bg.jpg', alt: 'Background', speed: 0.1 },
    { src: '/fg.jpg', alt: 'Foreground', speed: 0.9 },
  ]}
  height="60vh"
  mode="both"
  mouseStrength={30}
  overlay={{ color: '#000', opacity: 0.3 }}
>
  <h1>Optional content</h1>
</ParallaxImage>
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `layers` | `ParallaxLayer[]` | required | Image layers, rendered back-to-front |
| `height` | `string \| number` | `'60vh'` | Container height |
| `width` | `string \| number` | `'100%'` | Container width |
| `mode` | `'scroll' \| 'mouse' \| 'both'` | `'both'` | Which input drives the parallax |
| `mouseStrength` | `number` | `30` | Max pixel offset from cursor movement |
| `overlay` | `{ color?: string; opacity?: number }` | — | Solid colour overlay above all layers |
| `children` | `ReactNode` | — | Content rendered above the layers |

### ParallaxLayer

| Prop | Type | Default | Description |
|---|---|---|---|
| `src` | `string` | required | Image URL |
| `alt` | `string` | `''` | Alt text |
| `speed` | `number` | `0.5` | Parallax intensity — `0` = no movement, `1` = full movement |
| `objectFit` | `CSSProperties['objectFit']` | `'cover'` | CSS object-fit |
| `zIndex` | `number` | `0` | Layer stacking order |

> Layers with low `speed` read as background; high `speed` as foreground. The greater the spread between speeds, the more dramatic the depth effect.

---

## ParallaxHeroBanner

A full-bleed sticky panel that pans horizontally through 1–5 images as the user scrolls vertically. Images with `focus` set linger on screen proportionally longer. Captions cross-fade one at a time with a slide transition.

```tsx
<ParallaxHeroBanner
  images={[
    {
      src: '/mountain.jpg',
      alt: 'Mountain valley',
      focus: 1,
      caption: <h2>The Valley</h2>,
    },
    {
      src: '/ocean.jpg',
      alt: 'Open ocean',
      focus: 2,                    // stays on screen twice as long
      objectPosition: 'center 40%',
      caption: <h2>Open Ocean</h2>,
    },
    {
      src: '/forest.jpg',
      alt: 'Forest',
      focus: 1,
    },
  ]}
  scrollSpeed={1.8}
  height="100vh"
  showIndicators
/>
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `images` | `HeroBannerImage[]` | required | 1–5 images (extras ignored) |
| `scrollSpeed` | `number` | `1.5` | Viewport heights of scroll per standard transition. Higher = slower overall pan |
| `height` | `string \| number` | `'100vh'` | Sticky panel height |
| `showIndicators` | `boolean` | `true` | Show position dots |

### HeroBannerImage

| Prop | Type | Default | Description |
|---|---|---|---|
| `src` | `string` | required | Image URL |
| `alt` | `string` | `''` | Alt text |
| `focus` | `1 \| 2 \| 3` | `1` | Scroll dwell multiplier — `2` = twice as long on screen |
| `objectFit` | `CSSProperties['objectFit']` | `'cover'` | CSS object-fit |
| `objectPosition` | `string` | `'center'` | CSS object-position, e.g. `'center 30%'` |
| `caption` | `ReactNode` | — | Shown while this image is centred; animates in/out automatically |

### How focus works

Scroll progress is distributed across images using a piecewise-linear function. Each transition is weighted by the average `focus` of its two neighbouring images, so a `focus: 2` image makes both the approach and departure feel slower — giving the viewer more time to appreciate it.

---

## ParallaxGallery

A smaller, embeddable version of the hero banner. Designed to sit inline on a page rather than spanning the full viewport. Adjacent images peek in from the sides to hint at continuity.

```tsx
<ParallaxGallery
  images={[
    { src: '/img1.jpg', alt: 'Valley',  focus: 1 },
    { src: '/img2.jpg', alt: 'Ocean',   focus: 2, caption: <span>Featured</span> },
    { src: '/img3.jpg', alt: 'Peaks',   focus: 2, caption: <span>Featured</span> },
    { src: '/img4.jpg', alt: 'Forest',  focus: 1 },
  ]}
  height={420}
  peek={0.1}
  scrollSpeed={1.0}
  showIndicators
  showCounter
/>
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `images` | `GalleryImage[]` | required | 1–5 images (extras ignored) |
| `height` | `string \| number` | `420` | Panel height in px (or any CSS value) |
| `width` | `string \| number` | `'100%'` | Panel width |
| `peek` | `number` | `0.1` | Fraction of panel width that adjacent images peek in from each side. `0` = full-width slots |
| `gap` | `number` | `12` | Gap between image slots in px |
| `scrollSpeed` | `number` | `1.0` | Viewport heights of scroll per standard transition |
| `showIndicators` | `boolean` | `true` | Show pill progress indicators |
| `showCounter` | `boolean` | `true` | Show `1 / N` counter |

### GalleryImage

| Prop | Type | Default | Description |
|---|---|---|---|
| `src` | `string` | required | Image URL |
| `alt` | `string` | `''` | Alt text |
| `focus` | `1 \| 2 \| 3` | `1` | Dwell multiplier (same as hero banner) |
| `objectFit` | `CSSProperties['objectFit']` | `'cover'` | CSS object-fit |
| `objectPosition` | `string` | `'center'` | CSS object-position |
| `caption` | `ReactNode` | — | Shown while this image is centred |

---

## Project structure

```
src/
├── components/
│   ├── parallaxUtils.ts          # Shared scroll math (breakpoints, interpolation)
│   ├── ParallaxImage/
│   │   ├── ParallaxImage.tsx
│   │   ├── ParallaxImage.module.css
│   │   └── index.ts
│   ├── ParallaxHeroBanner/
│   │   ├── ParallaxHeroBanner.tsx
│   │   ├── ParallaxHeroBanner.module.css
│   │   └── index.ts
│   └── ParallaxGallery/
│       ├── ParallaxGallery.tsx
│       ├── ParallaxGallery.module.css
│       └── index.ts
├── index.ts                      # Library entry point
├── App.tsx                       # Demo app
└── main.tsx
```

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start demo app at localhost:5173 |
| `npm run build:lib` | Build distributable library to `dist/` |
| `npm run build` | Type-check + build |

## Tech stack

- [Vite 6](https://vitejs.dev/)
- [React 19](https://react.dev/)
- [TypeScript 5.7](https://www.typescriptlang.org/)
- [Framer Motion 12](https://www.framer.com/motion/)
- [vite-plugin-dts](https://github.com/qmhc/vite-plugin-dts) for TypeScript declaration generation

## Accessibility

All components respect `prefers-reduced-motion` — when enabled, all parallax movement is disabled and images render statically.
