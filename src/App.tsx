import { ParallaxImage } from './components/ParallaxImage';
import { ParallaxHeroBanner } from './components/ParallaxHeroBanner';
import { ParallaxGallery } from './components/ParallaxGallery';
import './App.css';

// ── ParallaxImage demo data ───────────────────────────────────────────────────

const MOUNTAINS = [
  { src: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1600&q=80', alt: 'Mountain range', speed: 0.1 },
  { src: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1600&q=80', alt: 'Mountain foreground', speed: 0.9 },
];

const FOREST = [
  { src: 'https://images.unsplash.com/photo-1448375240586-882707db888b?w=1600&q=80', alt: 'Forest background', speed: 0.15 },
  { src: 'https://images.unsplash.com/photo-1518173946687-a4c8892bbd9f?w=1600&q=80', alt: 'Forest mid', speed: 0.45, style: { opacity: 0.85 } },
  { src: 'https://images.unsplash.com/photo-1542273917363-3b1817f69a2d?w=1600&q=80', alt: 'Forest fore', speed: 0.8, zIndex: 10 },
];

// ── ParallaxHeroBanner demo data ──────────────────────────────────────────────

const PANORAMAS = [
  {
    src: 'https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?w=2400&q=80',
    alt: 'Mountain valley at sunset',
    focus: 1 as const,
    objectPosition: 'center 60%',
    caption: <BannerCaption title="Valley at Sunset" subtitle="Yosemite, California" />,
  },
  {
    src: 'https://images.unsplash.com/photo-1505118380757-91f5f5632de0?w=2400&q=80',
    alt: 'Ocean horizon',
    focus: 2 as const,   // ← focus image — lingers twice as long
    objectPosition: 'center 40%',
    caption: <BannerCaption title="Open Ocean" subtitle="Pacific · 28°N" badge="Featured" />,
  },
  {
    src: 'https://images.unsplash.com/photo-1448375240586-882707db888b?w=2400&q=80',
    alt: 'Dense forest',
    focus: 1 as const,
    caption: <BannerCaption title="Ancient Forest" subtitle="Pacific Northwest" />,
  },
  {
    src: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=2400&q=80',
    alt: 'Rocky peaks',
    focus: 2 as const,   // ← second focus image
    objectPosition: 'center 30%',
    caption: <BannerCaption title="The Peaks" subtitle="Dolomites, Italy" badge="Featured" />,
  },
  {
    src: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=2400&q=80',
    alt: 'Snow-capped summit',
    focus: 1 as const,
    objectPosition: 'center 20%',
    caption: <BannerCaption title="The Summit" subtitle="Altitude 4,478 m" />,
  },
];

// ── Caption helper ────────────────────────────────────────────────────────────

function BannerCaption({
  title,
  subtitle,
  badge,
}: {
  title: string;
  subtitle: string;
  badge?: string;
}) {
  return (
    <div className="banner-caption">
      {badge && <span className="banner-badge">{badge}</span>}
      <h2 className="banner-title">{title}</h2>
      <p className="banner-subtitle">{subtitle}</p>
    </div>
  );
}

// ── Gallery demo data ─────────────────────────────────────────────────────────

const GALLERY_IMAGES = [
  {
    src: 'https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?w=1200&q=80',
    alt: 'Valley at golden hour',
    focus: 1 as const,
    caption: <span className="gallery-caption">Valley</span>,
  },
  {
    src: 'https://images.unsplash.com/photo-1505118380757-91f5f5632de0?w=1200&q=80',
    alt: 'Open ocean',
    focus: 2 as const,  // ← featured
    objectPosition: 'center 40%',
    caption: <span className="gallery-caption gallery-caption--featured">★ Open Ocean</span>,
  },
  {
    src: 'https://images.unsplash.com/photo-1448375240586-882707db888b?w=1200&q=80',
    alt: 'Forest light',
    focus: 1 as const,
    caption: <span className="gallery-caption">Forest</span>,
  },
  {
    src: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1200&q=80',
    alt: 'Rocky peaks',
    focus: 2 as const,  // ← featured
    objectPosition: 'center 30%',
    caption: <span className="gallery-caption gallery-caption--featured">★ The Peaks</span>,
  },
  {
    src: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200&q=80',
    alt: 'Snow summit',
    focus: 1 as const,
    caption: <span className="gallery-caption">Summit</span>,
  },
];

// ── App ───────────────────────────────────────────────────────────────────────

export default function App() {
  return (
    <main>
      {/* ── ParallaxHeroBanner — full demo ── */}
      <ParallaxHeroBanner
        images={PANORAMAS}
        scrollSpeed={1.8}
        height="100vh"
        showIndicators
      />

      <section className="section-break">
        <h1>React Component Library</h1>
        <p>Scroll up to see the hero banner. Scroll down for the gallery and depth parallax.</p>
        <ul>
          <li><strong>ParallaxHeroBanner</strong> — full-bleed vertical scroll → horizontal pan</li>
          <li><strong>ParallaxGallery</strong> — inline gallery with peek, focus dwell &amp; counter</li>
          <li><strong>ParallaxImage</strong> — multi-layer depth parallax (scroll &amp; mouse)</li>
        </ul>
      </section>

      {/* ── ParallaxGallery demos ── */}
      <section className="demo-section">
        <h2>ParallaxGallery — 5 images, 2 with focus:2</h2>
        <p>Scroll slowly — notice how "Ocean" and "Peaks" linger twice as long.</p>
        <ParallaxGallery
          images={GALLERY_IMAGES}
          height={420}
          peek={0.1}
          scrollSpeed={1.0}
          showIndicators
          showCounter
        />
      </section>

      <section className="demo-section">
        <h2>ParallaxGallery — no peek, 3 images</h2>
        <p>Full-width slots, more like a classic slideshow.</p>
        <ParallaxGallery
          images={GALLERY_IMAGES.slice(0, 3)}
          height={340}
          peek={0}
          gap={0}
          scrollSpeed={1.2}
          showIndicators
          showCounter
        />
      </section>

      {/* ── ParallaxImage demos ── */}
      <section className="demo-section">
        <h2>ParallaxImage — scroll mode, 2 layers</h2>
        <p>Layers shift at different speeds as you scroll past.</p>
        <ParallaxImage layers={MOUNTAINS} height="55vh" mode="scroll" overlay={{ color: '#1a1a2e', opacity: 0.25 }}>
          <div className="caption"><span>Mountains</span></div>
        </ParallaxImage>
      </section>

      <section className="demo-section">
        <h2>ParallaxImage — mouse mode, 3 layers</h2>
        <p>Move your cursor over the image to see depth.</p>
        <ParallaxImage layers={FOREST} height="55vh" mode="mouse" mouseStrength={40} overlay={{ color: '#0d1b2a', opacity: 0.2 }}>
          <div className="caption"><span>Forest</span></div>
        </ParallaxImage>
      </section>

      <div className="spacer" />
    </main>
  );
}
