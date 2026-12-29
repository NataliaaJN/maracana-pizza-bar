import { describe, expect, it } from 'vitest'
import { packagingStart, packagingTiming } from './packagingMotion'

describe('pizza packaging handoff', () => {
  const target = { x: 400, y: 450, size: 400 }
  const viewport = { width: 1440, height: 900 }
  it('starts on the original visible pizza centre and scale', () => {
    expect(packagingStart({x: 730, y: 500, size: 560},target,viewport)).toEqual({ x:330,y:50,scale:1.4 })
  })
  it('uses the paddle entrance when the preview is outside the viewport or missing', () => {
    expect(packagingStart(null,target,viewport)).toEqual(packagingStart({x: 350,y:-500,size:300},target,viewport))
  })
  it('allocates separate beats for arriving, removing the paddle and closing the lid', () => {
    expect(Object.values(packagingTiming).every(value => value > 0)).toBe(true)
    expect(Object.values(packagingTiming).reduce((a,b)=>a+b,0)).toBeLessThan(2500)
  })
})
