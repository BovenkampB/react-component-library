import { useRef, useEffect, useState, type CSSProperties } from 'react';
import {
  motion,
  useScroll,
  useTransform,
  useMotionValueEvent,
  type MotionValue,
} from 'framer-motion';
import {
  computeBreakpoints,
  interpolateBreakpoints,
  neighbourHalves,
  buildCaptionFade,
} from '../parallaxUtils';
import styles from './ParallaxGallery.module.css';

// ─── Public types ─────────────────────────────────────────────────────────────

export interface GalleryImage {
  src: string;
  alt?: string;
  /**
   * Allocates more scroll distance to this image so it lingers in view.
   * 1 = normal · 2 = double dwell · 3 = triple dwell
   * @default 1
   */
  focus?: 1 | 2 | 3;
  objectFit?: CSSProperties['objectFit'];
  /** CSS object-position, e.g. "center 30%". */
  objectPosition?: string;
  /** Content faded in/out as this image centers in the gallery. */
  caption?: React.ReactNode;
}

export interface ParallaxGalleryProps {
  /** 1–5 images. Any beyond 5 are ignored. */
  images: GalleryImage[];
  /** Gallery panel height. @default 420 */
  height?: string | number;
  /** Gallery panel width. @default '100%' */
  width?: string | number;
  /**
   * Fraction of the gallery width that adjacent images peek in from each side.
   * 0 = no peek (full-width slots), 0.12 = 12% peek on each side.
   * @default 0.1
   */
  peek?: number;
  /** Gap between image slots in px. @default 12 */
  gap?: number;
  /**
   * Viewport heights of scroll distance per standard image transition.
   * @default 1.0
   */
  scrollSpeed?: number;
  /** Show pill/bar progress indicators. @default true */
  showIndicators?: boolean;
  /** Show "1 / N" counter. @default true */
  showCounter?: boolean;
  className?: string;
  style?: CSSProperties;
}

// ─── Image slot ────────────────────────────────────────────────────────────────

interface SlotProps {
  image: GalleryImage;
  slotWidth: number;
  scrollYProgress: MotionValue<number>;
  index: number;
  allInputs: number[];
  center: number;
  halfLeft: number;
  halfRight: number;
}

function ImageSlot({
  image,
  slotWidth,
  scrollYProgress,
  index,
  allInputs,
  center,
  halfLeft,
  halfRight,
}: SlotProps) {
  const { inputs: fadeInputs, outputs: fadeOutputs } = buildCaptionFade(index, allInputs);
  const captionOpacity = useTransform(scrollYProgress, fadeInputs, fadeOutputs);

  // Slightly dim images that are out of focus (the peek previews)
  const lo = Math.max(0, center - halfLeft);
  const hi = Math.min(1, center + halfRight);
  const brightness = useTransform(scrollYProgress, [lo, center, hi], [0.65, 1, 0.65]);

  return (
    <motion.div
      className={styles.slot}
      style={{ width: slotWidth, minWidth: slotWidth, filter: useTransform(brightness, (b) => `brightness(${b})`) }}
    >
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
      {image.caption && (
        <motion.div className={styles.caption} style={{ opacity: captionOpacity }}>
          {image.caption}
        </motion.div>
      )}
    </motion.div>
  );
}

// ─── Pill indicator (morphs from dot to pill when active) ─────────────────────

interface PillProps {
  scrollYProgress: MotionValue<number>;
  center: number;
  halfLeft: number;
  halfRight: number;
}

function Pill({ scrollYProgress, center, halfLeft, halfRight }: PillProps) {
  const lo = Math.max(0, center - halfLeft);
  const hi = Math.min(1, center + halfRight);
  const width = useTransform(scrollYProgress, [lo, center, hi], [6, 20, 6]);
  const opacity = useTransform(scrollYProgress, [lo, center, hi], [0.35, 1, 0.35]);
  return <motion.span className={styles.pill} style={{ width, opacity }} />;
}

interface IndicatorsProps {
  count: number;
  scrollYProgress: MotionValue<number>;
  inputs: number[];
}

function Indicators({ count, scrollYProgress, inputs }: IndicatorsProps) {
  return (
    <div className={styles.indicators} aria-hidden>
      {Array.from({ length: count }, (_, i) => {
        const { halfLeft, halfRight } = neighbourHalves(i, inputs);
        return (
          <Pill
            key={i}
            scrollYProgress={scrollYProgress}
            center={inputs[i]}
            halfLeft={halfLeft}
            halfRight={halfRight}
          />
        );
      })}
    </div>
  );
}

// ─── Counter "2 / 5" ─────────────────────────────────────────────────────────

interface CounterProps {
  activeIndex: number;
  total: number;
}

function Counter({ activeIndex, total }: CounterProps) {
  return (
    <div className={styles.counter} aria-label={`Image ${activeIndex + 1} of ${total}`}>
      <span className={styles.counterCurrent}>{activeIndex + 1}</span>
      <span className={styles.counterSep}>/</span>
      <span className={styles.counterTotal}>{total}</span>
    </div>
  );
}

// ─── Public component ─────────────────────────────────────────────────────────

export function ParallaxGallery({
  images,
  height = 420,
  width = '100%',
  peek = 0.1,
  gap = 12,
  scrollSpeed = 1.0,
  showIndicators = true,
  showCounter = true,
  className,
  style,
}: ParallaxGalleryProps) {
  const N = Math.min(Math.max(images.length, 1), 5);
  const clamped = images.slice(0, N);
  const weights = clamped.map((img) => img.focus ?? 1);
  const { inputs, outputs } = computeBreakpoints(weights);

  // Same tall-wrapper + sticky-panel pattern as the hero banner.
  const wrapperHeight = `${(1 + scrollSpeed * (N - 1)) * 100}vh`;

  const wrapperRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  // containerWidth drives both slot widths AND the x transform.
  // We need state here (not just a ref) so the slot <div>s re-render on resize.
  const [containerWidth, setContainerWidth] = useState(0);
  const widthRef = useRef(0);

  useEffect(() => {
    if (!panelRef.current) return;
    const measure = () => {
      const w = panelRef.current?.offsetWidth ?? 0;
      widthRef.current = w;
      setContainerWidth(w);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(panelRef.current);
    return () => ro.disconnect();
  }, []);

  const { scrollYProgress } = useScroll({
    target: wrapperRef,
    offset: ['start start', 'end end'],
  });

  // Active image index (for counter display)
  const [activeIndex, setActiveIndex] = useState(0);
  useMotionValueEvent(scrollYProgress, 'change', (p) => {
    const raw = interpolateBreakpoints(p, inputs, outputs);
    setActiveIndex(Math.round(raw));
  });

  // Slot dimensions
  const slotWidth = containerWidth * (1 - 2 * peek);

  // x offset so that image i is centered in the panel:
  //   left edge of slot i should land at: peek * containerWidth
  //   strip starts at: x (the transform value)
  //   slot i left edge = x + i * (slotWidth + gap)
  //   → x = peek * W - i * (slotWidth + gap)
  const x = useTransform(scrollYProgress, (p) => {
    const W = widthRef.current;
    const sw = W * (1 - 2 * peek);
    const multiplier = interpolateBreakpoints(p, inputs, outputs);
    return W * peek - multiplier * (sw + gap);
  });

  return (
    <div ref={wrapperRef} style={{ height: wrapperHeight, position: 'relative', width }}>
      <div
        ref={panelRef}
        className={[styles.panel, className].filter(Boolean).join(' ')}
        style={{ height, ...style }}
      >
        {/* Strip slides horizontally; overflow is clipped by the panel. */}
        <motion.div className={styles.strip} style={{ x }}>
          {clamped.map((image, i) => {
            const { halfLeft, halfRight } = neighbourHalves(i, inputs);
            return (
              <ImageSlot
                key={i}
                image={image}
                slotWidth={slotWidth}
                scrollYProgress={scrollYProgress}
                index={i}
                allInputs={inputs}
                center={inputs[i]}
                halfLeft={halfLeft}
                halfRight={halfRight}
              />
            );
          })}
        </motion.div>

        {/* Bottom bar: indicators left, counter right */}
        {(showIndicators || showCounter) && N > 1 && (
          <div className={styles.bottomBar}>
            {showIndicators && (
              <Indicators
                count={N}
                scrollYProgress={scrollYProgress}
                inputs={inputs}
              />
            )}
            {showCounter && (
              <Counter activeIndex={activeIndex} total={N} />
            )}
          </div>
        )}
      </div>
    </div>
  );
}
