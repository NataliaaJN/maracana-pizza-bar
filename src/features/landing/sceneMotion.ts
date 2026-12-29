export const clamp = (value: number) => Math.min(1, Math.max(0, value))
export const lerp = (from: number, to: number, t: number) => from + (to - from) * t

/** Scrubbing the same scroll position always produces the same frame. */
export function ease(value: number) {
  const t = clamp(value)
  return t * t * (3 - 2 * t)
}

export interface Point {
  x: number
  y: number
}

export interface PizzaPose extends Point {
  size: number
  angle: number
  squash: number
}

/** Camera and pizza share the exact same transform until the table is revealed. */
export function cameraPose(progress: number, width: number, height: number, tableWidth: number): PizzaPose {
  const t = ease(progress)
  const mobile = width <= 760
  return {
    x: lerp(width * (mobile ? .53 : .72), width * .5, t),
    y: lerp(height * (mobile ? .68 : .54), height * .53, t),
    size: tableWidth * lerp(mobile ? 2.15 : 2.35, 1, t),
    angle: lerp(-11, 0, t),
    squash: lerp(.75, 1, t),
  }
}

/** The pizza alone travels from the revealed pitch to the real configurator surface. */
export function pizzaFlight(progress: number, origin: PizzaPose, destination: PizzaPose): PizzaPose {
  const t = ease(progress)
  return {
    x: lerp(origin.x, destination.x, t),
    y: lerp(origin.y, destination.y, t),
    size: lerp(origin.size, destination.size, t),
    angle: 0,
    squash: 1,
  }
}

/** The empty centre circle in the photographic table occupies 27.5% of its width. */
export const pizzaDiameterRatio = .275

/** A short pinned beat makes the pizza visibly leave the table before the
 * page resumes its normal scroll into the configurator. */
export const departureOffset = (progress: number, height: number) => height * .20 * ease(progress)
