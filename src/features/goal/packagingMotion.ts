export interface PizzaOrigin { x: number; y: number; size: number }

export const packagingTiming = { arrive: 980, withdraw: 560, close: 720 } as const

/** Preserve the visible pizza's position across the route handoff. If the
 * preview was off-screen (often on mobile), enter on the paddle instead. */
export function packagingStart(origin: PizzaOrigin | null, target: PizzaOrigin, viewport: { width: number; height: number }) {
  const visible = origin && origin.size > 0 && origin.x + origin.size / 2 > 0 && origin.x - origin.size / 2 < viewport.width &&
    origin.y + origin.size / 2 > 0 && origin.y - origin.size / 2 < viewport.height
  return visible
    ? { x: origin.x - target.x, y: origin.y - target.y, scale: origin.size / target.size }
    : { x: -target.size * .75, y: target.size * .14, scale: .88 }
}
