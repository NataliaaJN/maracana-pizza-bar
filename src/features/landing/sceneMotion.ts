export type Scene = 0 | 1 | 2

export const clamp = (value: number) => Math.min(1, Math.max(0, value))

/** Reversible easing: the timeline is a pure function of the scroll position. */
export function segment(progress: number, start: number, end: number) {
  const t = clamp((progress - start) / (end - start))
  return t * t * (3 - 2 * t)
}

export const sceneStops = [0, .48, 1] as const

export function sampleScene(progress: number) {
  const p = clamp(progress)
  return {
    progress: p,
    active: (p < .25 ? 0 : p < .76 ? 1 : 2) as Scene,
    hero: 1 - segment(p, .16, .40),
    heroCopy: 1 - segment(p, .06, .25),
    zoom: segment(p, 0, .44),
    pitch: segment(p, .15, .41),
    team: segment(p, .23, .47) * (1 - segment(p, .60, .82)),
    teamEnter: segment(p, .23, .50),
    teamCopy: segment(p, .30, .46) * (1 - segment(p, .57, .70)),
    teamExit: segment(p, .60, .82),
    pizza: segment(p, .62, .83),
    pizzaEnter: segment(p, .58, .98),
    pizzaCopy: segment(p, .72, .89),
    extras: segment(p, .76, .98),
  }
}
