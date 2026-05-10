/**
 * Shared scroll-parallax math used by ParallaxHeroBanner and ParallaxGallery.
 *
 * The core idea: distribute the [0, 1] scroll-progress range across N images
 * using per-image focus weights. A transition between image i and image i+1 is
 * weighted by the average of their two focus values, so a high-focus image
 * causes BOTH the approach and the departure to feel slower.
 */

export function computeBreakpoints(weights: number[]): {
  inputs: number[];
  outputs: number[];
} {
  const N = weights.length;
  if (N <= 1) return { inputs: [0, 1], outputs: [0, 0] };

  const transWeights: number[] = [];
  for (let i = 0; i < N - 1; i++) {
    transWeights.push((weights[i] + weights[i + 1]) / 2);
  }
  const total = transWeights.reduce((s, w) => s + w, 0);

  const inputs: number[] = [0];
  let cum = 0;
  for (let i = 0; i < N - 1; i++) {
    cum += transWeights[i] / total;
    inputs.push(i === N - 2 ? 1 : cum);
  }

  // outputs[i] = i  (unitless multiplier; caller multiplies by pixel offset)
  const outputs = Array.from({ length: N }, (_, i) => i);
  return { inputs, outputs };
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

/** Piecewise-linear interpolation through breakpoint arrays. */
export function interpolateBreakpoints(
  progress: number,
  inputs: number[],
  outputs: number[],
): number {
  const last = inputs.length - 1;
  if (progress <= inputs[0]) return outputs[0];
  if (progress >= inputs[last]) return outputs[last];
  for (let i = 0; i < last; i++) {
    if (progress >= inputs[i] && progress <= inputs[i + 1]) {
      const t = (progress - inputs[i]) / (inputs[i + 1] - inputs[i]);
      return lerp(outputs[i], outputs[i + 1], t);
    }
  }
  return outputs[last];
}

/**
 * Computes the half-distances to neighbouring breakpoints for image i.
 * Used to size indicator animation ranges.
 */
export function neighbourHalves(
  i: number,
  inputs: number[],
): { halfLeft: number; halfRight: number } {
  const center = inputs[i];
  const halfLeft = i > 0 ? (center - inputs[i - 1]) / 2 : center || 0.25;
  const halfRight =
    i < inputs.length - 1 ? (inputs[i + 1] - center) / 2 : 1 - center || 0.25;
  return { halfLeft: halfLeft || 0.25, halfRight: halfRight || 0.25 };
}

/**
 * Builds a strictly-monotone input/output pair for a caption opacity animation.
 *
 * The fade spans the FULL distance between neighbouring breakpoints so that:
 * - The first image is opacity 1 at progress 0 and reaches exactly 0 when
 *   the next image is centred (no floating-point residue).
 * - Middle images cross-fade symmetrically around their centre point.
 * - The last image reaches exactly 1 at progress 1.
 */
export function buildCaptionFade(
  i: number,
  inputs: number[],
): { inputs: number[]; outputs: number[] } {
  const N = inputs.length;
  if (N === 1) return { inputs: [0, 1], outputs: [1, 1] };

  const prev = i > 0 ? inputs[i - 1] : null;
  const next = i < N - 1 ? inputs[i + 1] : null;

  if (prev === null) {
    // First image: visible at start, fade fully out by the time the next
    // image is centred.
    return { inputs: [0, next!], outputs: [1, 0] };
  }
  if (next === null) {
    // Last image: fade in from the previous centre, visible at end.
    return { inputs: [prev, 1], outputs: [0, 1] };
  }
  // Middle image: fade in [prev → centre], hold, fade out [centre → next].
  return { inputs: [prev, inputs[i], next], outputs: [0, 1, 0] };
}
