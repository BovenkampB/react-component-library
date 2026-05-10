import {
  useRef,
  useCallback,
  useState,
  useEffect,
  type CSSProperties,
  type MouseEvent,
} from 'react';
import {
  motion,
  useScroll,
  useTransform,
  useMotionValue,
  useSpring,
  type MotionValue,
} from 'framer-motion';
import styles from './ParallaxImage.module.css';

export interface ParallaxLayer {
  /** Image source URL */
  src: string;
  alt?: string;
  /**
   * How strongly this layer reacts to parallax movement.
   * 0 = no movement, 1 = maximum movement.
   * Layers with different speeds create the depth illusion.
   * @default 0.5
   */
  speed?: number;
  objectFit?: CSSProperties['objectFit'];
  zIndex?: number;
  style?: CSSProperties;
}

export interface ParallaxImageProps {
  layers: ParallaxLayer[];
  /** Container height. @default '60vh' */
  height?: string | number;
  /** Container width. @default '100%' */
  width?: string | number;
  /**
   * - `scroll` — layers shift as the user scrolls
   * - `mouse`  — layers shift based on cursor position
   * - `both`   — combines both effects
   * @default 'both'
   */
  mode?: 'scroll' | 'mouse' | 'both';
  /**
   * Max pixel offset produced by mouse movement (split equally left/right, up/down).
   * @default 30
   */
  mouseStrength?: number;
  /** Optional overlay rendered on top of all layers */
  overlay?: {
    color?: string;
    opacity?: number;
  };
  /** Content rendered above all layers */
  children?: React.ReactNode;
  className?: string;
  style?: CSSProperties;
}

// ─── Internal single-layer renderer ──────────────────────────────────────────

interface LayerProps {
  layer: ParallaxLayer;
  scrollYProgress: MotionValue<number>;
  mouseX: MotionValue<number>;
  mouseY: MotionValue<number>;
  mode: NonNullable<ParallaxImageProps['mode']>;
  mouseStrength: number;
  reducedMotion: boolean;
}

function Layer({
  layer,
  scrollYProgress,
  mouseX,
  mouseY,
  mode,
  mouseStrength,
  reducedMotion,
}: LayerProps) {
  const speed = layer.speed ?? 0.5;

  // How many pixels the layer travels over a full scroll pass.
  const scrollTravel = 200 * speed;

  // scroll parallax: maps [0 → 1] scroll progress to [+travel → -travel] px
  const rawScrollY = useTransform(
    scrollYProgress,
    [0, 1],
    reducedMotion ? [0, 0] : [scrollTravel, -scrollTravel],
  );

  // mouse parallax (mouseX/mouseY are already spring-smoothed at the parent)
  const rawMouseX = useTransform(
    mouseX,
    reducedMotion ? () => 0 : (v) => v * speed,
  );
  const rawMouseY = useTransform(
    mouseY,
    reducedMotion ? () => 0 : (v) => v * speed,
  );

  // Combine scroll + mouse into final x/y
  const x = useTransform(rawMouseX, (mx) =>
    mode === 'scroll' ? 0 : mx,
  );

  const y = useTransform(
    [rawScrollY, rawMouseY] as [MotionValue<number>, MotionValue<number>],
    ([sy, my]: number[]) => {
      if (mode === 'scroll') return sy;
      if (mode === 'mouse') return my;
      return sy + my;
    },
  );

  // Expand the image beyond container bounds so edges never show during movement.
  // We need extra room equal to the max travel in each direction.
  const totalTravel = scrollTravel + (mode !== 'scroll' ? mouseStrength * speed : 0);
  const overflow = Math.ceil(totalTravel) + 4; // +4px safety buffer

  return (
    <motion.div
      aria-hidden={!!layer.alt}
      style={{
        position: 'absolute',
        top: -overflow,
        left: -overflow,
        right: -overflow,
        bottom: -overflow,
        zIndex: layer.zIndex ?? 0,
        x,
        y,
        willChange: 'transform',
      }}
    >
      <img
        src={layer.src}
        alt={layer.alt ?? ''}
        draggable={false}
        style={{
          display: 'block',
          width: '100%',
          height: '100%',
          objectFit: layer.objectFit ?? 'cover',
          userSelect: 'none',
          ...layer.style,
        }}
      />
    </motion.div>
  );
}

// ─── Public component ─────────────────────────────────────────────────────────

export function ParallaxImage({
  layers,
  height = '60vh',
  width = '100%',
  mode = 'both',
  mouseStrength = 30,
  overlay,
  children,
  className,
  style,
}: ParallaxImageProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  // ── Scroll parallax ──
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });

  // ── Mouse parallax ──
  // Raw motion values in [-mouseStrength, +mouseStrength] px
  const rawMouseX = useMotionValue(0);
  const rawMouseY = useMotionValue(0);

  // Spring smoothing so cursor feels weighted / organic
  const springConfig = { stiffness: 80, damping: 20, mass: 1 };
  const mouseX = useSpring(rawMouseX, springConfig);
  const mouseY = useSpring(rawMouseY, springConfig);

  const handleMouseMove = useCallback(
    (e: MouseEvent<HTMLDivElement>) => {
      if (mode === 'scroll' || reducedMotion) return;
      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect) return;
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      // normalise to [-1, 1] then scale to mouseStrength
      rawMouseX.set(((e.clientX - cx) / (rect.width / 2)) * mouseStrength);
      rawMouseY.set(((e.clientY - cy) / (rect.height / 2)) * mouseStrength);
    },
    [mode, mouseStrength, rawMouseX, rawMouseY, reducedMotion],
  );

  const handleMouseLeave = useCallback(() => {
    rawMouseX.set(0);
    rawMouseY.set(0);
  }, [rawMouseX, rawMouseY]);

  return (
    <div
      ref={containerRef}
      className={[styles.container, className].filter(Boolean).join(' ')}
      style={{ height, width, ...style }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {layers.map((layer, i) => (
        <Layer
          key={i}
          layer={layer}
          scrollYProgress={scrollYProgress}
          mouseX={mouseX}
          mouseY={mouseY}
          mode={mode}
          mouseStrength={mouseStrength}
          reducedMotion={reducedMotion}
        />
      ))}

      {overlay && (
        <div
          aria-hidden
          style={{
            position: 'absolute',
            inset: 0,
            zIndex: 50,
            backgroundColor: overlay.color ?? '#000',
            opacity: overlay.opacity ?? 0.3,
            pointerEvents: 'none',
          }}
        />
      )}

      {children && (
        <div className={styles.content}>
          {children}
        </div>
      )}
    </div>
  );
}
