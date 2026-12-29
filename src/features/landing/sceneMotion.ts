export const clamp = (value: number) => Math.min(1, Math.max(0, value))
export const lerp = (from: number, to: number, t: number) => from + (to - from) * t

/** Scrubbing the same scroll position always produces the same frame. */
export function ease(value: number) {
  const t = clamp(value)
  return t * t * (3 - 2 * t)
}

export interface Point { x: number; y: number }
export interface PizzaPose extends Point { size: number; angle: number; squash: number }

export const pizzaDiameterRatio = .275

/** Position of the pizza in the two original photographic hero crops. */
export function heroPhoto(width: number, height: number) {
  const mobile = width <= 760
  const wide = mobile || width / height >= 2.1
  const photo = wide
    ? { asset: 'hero', width: 1850, height: 651, cx: 1050, cy: 310, diameter: 860, squash: .615 }
    : { asset: 'hero-desktop', width: 1672, height: 941, cx: 1023, cy: 472, diameter: 722, squash: .665 }
  const scale = mobile
    ? Math.min(width * .91 / photo.diameter, height * .44 / (photo.diameter * photo.squash))
    : Math.max(width / photo.width, height / photo.height)
  return {
    ...photo,
    width: photo.width * scale,
    height: photo.height * scale,
    cx: photo.cx * scale,
    cy: photo.cy * scale,
    diameter: photo.diameter * scale,
    x: mobile ? width * .52 : (width - photo.width * scale) / 2 + photo.cx * scale,
    y: mobile ? height * .68 : (height - photo.height * scale) / 2 + photo.cy * scale,
  }
}

/** The reveal is anchored to the pizza in the original photograph, not a
 * separately positioned image. Both layers share this camera during the pullback. */
export function cameraPose(progress: number, width: number, height: number, tableWidth: number): PizzaPose {
  const t = ease(progress)
  const hero = heroPhoto(width, height)
  return {
    x: lerp(hero.x, width * .5, t),
    y: lerp(hero.y, height * .53, t),
    size: lerp(hero.diameter / pizzaDiameterRatio, tableWidth, t),
    angle: lerp(-11, 0, t),
    squash: lerp(hero.squash, 1, t),
  }
}

/** The pizza alone travels from the revealed pitch to the real configurator surface. */
export function pizzaFlight(progress: number, origin: PizzaPose, destination: PizzaPose): PizzaPose {
  const t = ease(progress)
  return {
    x: lerp(origin.x, destination.x, t),
    y: lerp(origin.y, destination.y, t),
    size: lerp(origin.size, destination.size, t),
    angle: lerp(origin.angle, destination.angle, t),
    squash: lerp(origin.squash, destination.squash, t),
  }
}

export const departureOffset = (progress: number, height: number) => height * .20 * ease(progress)
