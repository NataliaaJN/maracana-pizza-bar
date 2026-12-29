import { describe, expect, it } from 'vitest'
import { cameraPose, ease, heroPhoto, pizzaDiameterRatio, pizzaFlight } from './sceneMotion'

describe('continuous foosball reveal', () => {
  it('zooms out, straightens and ends on the centre of one table', () => {
    const start = cameraPose(0, 1440, 900, 1100)
    const end = cameraPose(1, 1440, 900, 1100)
    expect(start.size).toBeGreaterThan(end.size)
    expect(start.angle).toBeLessThan(0)
    expect(start.squash).toBeLessThan(1)
    expect(end).toEqual({ x: 720, y: 477, size: 1100, angle: 0, squash: 1 })
    expect(cameraPose(2, 1440, 900, 1100)).toEqual(end)
  })

  it('aligns the original photo and the independent pizza at the first frame', () => {
    for (const [width, height] of [[1440,900],[1672,588],[393,852]]) {
      const photo = heroPhoto(width!, height!)
      const start = cameraPose(0,width!,height!,1100)
      expect(start.x).toBe(photo.x)
      expect(start.y).toBe(photo.y)
      expect(start.size * pizzaDiameterRatio).toBeCloseTo(photo.diameter)
      expect(start.squash).toBe(photo.squash)
    }
    expect(heroPhoto(1672,588).asset).toBe('hero')
    expect(heroPhoto(1440,900).asset).toBe('hero-desktop')
  })

  it('moves only the pizza after the camera stops and lands exactly on the target', () => {
    const table = cameraPose(1, 1440, 900, 1100)
    const origin = { ...table, size: table.size * pizzaDiameterRatio }
    const target = { x: 705, y: 1450, size: 590, angle: 0, squash: 1 }
    expect(pizzaFlight(0, origin, target)).toEqual(origin)
    expect(pizzaFlight(1, origin, target)).toEqual(target)
    expect(pizzaFlight(.5, origin, target)).toEqual({ x: 712.5, y: 963.5, size: 446.25, angle: 0, squash: 1 })
    expect(cameraPose(1.5, 1440, 900, 1100)).toEqual(table)
  })

  it('is deterministic and reversible, and clamps out-of-range scroll', () => {
    const mid = cameraPose(.4, 390, 844, 380)
    cameraPose(.95, 390, 844, 380)
    expect(cameraPose(.4, 390, 844, 380)).toEqual(mid)
    expect(ease(-1)).toBe(0)
    expect(ease(2)).toBe(1)
    expect(ease(.5)).toBe(.5)
  })
})
