import { describe, expect, it } from 'vitest'
import { sampleScene, sceneStops, segment } from './sceneMotion'

describe('scroll timeline', () => {
  it('pins the three stops to fully readable compositions', () => {
    const [opening, team, final] = sceneStops.map(sampleScene)
    expect(opening).toMatchObject({ active: 0, hero: 1, heroCopy: 1, zoom: 0, pitch: 0, team: 0, pizza: 0 })
    expect(team).toMatchObject({ active: 1, hero: 0, team: 1, teamCopy: 1, pitch: 1, pizza: 0 })
    expect(final).toMatchObject({ active: 2, hero: 0, team: 0, pizza: 1, pizzaCopy: 1, extras: 1, pizzaEnter: 1 })
  })
  it('clamps progress and is deterministic when the user reverses direction', () => {
    expect(sampleScene(-1)).toEqual(sampleScene(0))
    expect(sampleScene(2)).toEqual(sampleScene(1))
    const halfway = sampleScene(.35)
    sampleScene(.8)
    expect(sampleScene(.35)).toEqual(halfway)
    for (let p = 0; p <= 1; p += .01) {
      const { active, ...values } = sampleScene(p)
      expect([0, 1, 2]).toContain(active)
      expect(Object.values(values).every(value => value >= 0 && value <= 1)).toBe(true)
    }
  })
  it('eases scene changes without a discontinuity at segment boundaries', () => {
    expect(segment(0, .2, .8)).toBe(0)
    expect(segment(.5, .2, .8)).toBeCloseTo(.5)
    expect(segment(1, .2, .8)).toBe(1)
  })
})
