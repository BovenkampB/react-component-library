import { useRef, useEffect, useState, type CSSProperties } from 'react';
import {
  motion,
  AnimatePresence,
  useScroll,
  useTransform,
  useMotionValueEvent,
  type MotionValue,
} from 'framer-motion';
import {
  computeBreakpoints,
  interpolateBreakpoints,
  neighbourHalves,
} from '../parallaxUtils';
import styles from './ParallaxHeroBanner.module.css';

// ─── Public types ─────────────────────────────────────────────────────────────

export interface HeroBannerImage {
  src: string;
  alt?: string;
  /**
   * Allocates more scroll distance to this image so it lingers in view.
   * 1 = normal · 2 = double dwell · 3 = triple dwell
   * @default 1
   */
  focus?: 1 | 2 | 3;
  objectFit?: CSSProperties['objectFit'];
  /**
   * CSS object-position, e.g. "center top" or "80% 50%".
   * Useful for panoramas where the horizon is off-center.
   */
  objectPosition?: string;
  /** Optional content overlaid on the panel while this image is centred. */
  caption?: React.ReactNode;
}

export interface ParallaxHeroBannerProps {
  /** 1–5 images. Any beyond 5 are ignored. */
  images: HeroBannerImage[];
  /**
   * Viewport heights of scroll distance per standard (non-focus) image transition.
   * @default 1.5
   */
  scrollSpeed?: number;
  /** Height of the visible sticky panel. @default '100vh' */
  height?: string | number;
  /** Show position dots. @default true */
  showIndicators?: boolean;
  className?: string;
  style?: CSSProperties;
}

// ─── Image-only slot ──────────────────────────────────────────────────────────

function ImageSlot({ image }: { image: HeroBannerImage }) {
  return (
    <div className={styles.slot}>
      <img
        src={image.src}
        alt={image.alt ?? ''}
        draggable={false}
        style={{
          width: '100%',
          height: '100%',
          objectFit: image.objectFit ?? 'cover',
          objectPosition: image.objectPosition ?? 'center',
          userSelect: 'none',
          display: 'block',
        }}
      />
    </div>
  );
}

// ─── Caption overlay ──────────────────────────────────────────────────────────
//
// Only the ACTIVE caption is mounted. AnimatePresence mode="wait" ensures the
// exit animation fully completes before the next caption enters, so two captions
// can never be visible at the same time.

interface CaptionLayerProps {
  images: HeroBannerImage[];
  scrollYProgress: MotionValue<number>;
  inputs: number[];
  outputs: number[];
}

function CaptionLayer({ images, scrollYProgress, inputs, outputs }: CaptionLayerProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  useMotionValueEvent(scrollYProgress, 'change', (p) => {
    const raw = interpolateBreakpoints(p, inputs, outputs);
    const next = Math.min(Math.max(Math.round(raw), 0), images.length - 1);
    setActiveIndex(next);
  });

  if (!images.some((img) => img.caption)) return null;

  const caption = images[activeIndex]?.caption;

  return (
    <div className={styles.captionLayer}>
      <AnimatePresence mode="wait">
        {caption && (
          <motion.div
            key={activeIndex}
            className={styles.caption}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
          >
            {caption}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Position dot ─────────────────────────────────────────────────────────────

interface DotProps {
  scrollYProgress: MotionValue<number>;
  center: number;
  halfLeft: number;
  halfRight: number;
}

function Dot({ scrollYProgress, center, halfLeft, halfRight }: DotProps) {
  const lo = Math.max(0, center - halfLeft);
  const hi = Math.min(1, center + halfRight);
  const scale   = useTransform(scrollYProgress, [lo, center, hi], [1, 1.8, 1]);
  const opacity = useTransform(scrollYProgress, [lo, center, hi], [0.3, 1, 0.3]);
  return <motion.span className={styles.dot} style={{ scale, opacity }} />;
}

interface IndicatorsProps {
  scrollYProgress: MotionValue<number>;
  inputs: number[];
}

function Indicators({ scrollYProgress, inputs }: IndicatorsProps) {
  return (
    <div className={styles.indicators} aria-hidden>
      {inputs.map((center, i) => {
        const { halfLeft, halfRight } = neighbourHalves(i, inputs);
        return (
          <Dot
            key={i}
            scrollYProgress={scrollYProgress}
            center={center}
            halfLeft={halfLeft}
            halfRight={halfRight}
          />
        );
      })}
    </div>
  );
}

// ─── Public component ─────────────────────────────────────────────────────────

export function ParallaxHeroBanner({
  images,
  scrollSpeed = 1.5,
  height = '100vh',
  showIndicators = true,
  className,
  style,
}: ParallaxHeroBannerProps) {
  const N = Math.min(Math.max(images.length, 1), 5);
  const clamped = images.slice(0, N);
  const weights = clamped.map((img) => img.focus ?? 1);
  const { inputs, outputs } = computeBreakpoints(weights);

  const wrapperHeight = `${(1 + scrollSpeed * (N - 1)) * 100}vh`;

  const wrapperRef = useRef<HTMLDivElement>(null);
  const stickyRef  = useRef<HTMLDivElement>(null);
  const widthRef   = useRef(0);

  useEffect(() => {
    if (!stickyRef.current) return;
    widthRef.current = stickyRef.current.offsetWidth;
    const ro = new ResizeObserver(() => {
      widthRef.current = stickyRef.current?.offsetWidth ?? widthRef.current;
    });
    ro.observe(stickyRef.current);
    return () => ro.disconnect();
  }, []);

  const { scrollYProgress } = useScroll({
    target: wrapperRef,
    offset: ['start start', 'end end'],
  });

  const x = useTransform(scrollYProgress, (p) => {
    const multiplier = interpolateBreakpoints(p, inputs, outputs);
    return -multiplier * widthRef.current;
  });

  return (
    <div ref={wrapperRef} style={{ height: wrapperHeight, position: 'relative' }}>
      <div
        ref={stickyRef}
        className={[styles.sticky, className].filter(Boolean).join(' ')}
        style={{ height, ...style }}
      >
        <motion.div className={styles.strip} style={{ x, width: `${N * 100}%` }}>
          {clamped.map((image, i) => (
            <ImageSlot key={i} image={image} />
          ))}
        </motion.div>

        <CaptionLayer
          images={clamped}
          scrollYProgress={scrollYProgress}
          inputs={inputs}
          outputs={outputs}
        />

        {showIndicators && N > 1 && (
          <Indicators scrollYProgress={scrollYProgress} inputs={inputs} />
        )}
      </div>
    </div>
  );
}
