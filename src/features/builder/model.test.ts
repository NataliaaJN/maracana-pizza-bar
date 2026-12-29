import {describe,expect,it} from 'vitest'
import {extras} from '../pizza/catalog'
import {addExtra,newOrder,removeExtra,selectedSide,selectionState,setMode,sideAt,toggleExtra,toppingPositions,validPoint} from './model'

describe('configurador de pizzas',()=>{
  it('inicia con sabores distintos y sin extras',()=>{
    const order=newOrder('caprese')
    expect(order.mode).toBe('whole')
    expect(order.right).toBe('carbonara')
    expect(order.toppings).toEqual([])
  })
  it('selecciona y deselecciona sin mutar el pedido original',()=>{
    const original=newOrder('caprese')
    const added=toggleExtra(original,'jalapeno','whole')
    expect(selectionState(added,'jalapeno','whole')).toBe('selected')
    expect(original.toppings).toHaveLength(0)
    expect(toggleExtra(added,'jalapeno','whole').toppings).toHaveLength(0)
  })
  it('impide duplicados incluso al arrastrar repetidamente',()=>{
    const original=newOrder('caprese')
    const added=addExtra(original,'bacon','whole')
    expect(addExtra(added,'bacon','whole',{x:40,y:40})).toBe(added)
    expect(added.toppings).toHaveLength(1)
  })
  it('completa una selección parcial en ambas mitades sin duplicar la primera',()=>{
    let order=setMode(newOrder('caprese'),'half')
    order=addExtra(order,'mushroom','left',{x:30,y:50})
    expect(selectionState(order,'mushroom','both')).toBe('partial')
    expect(selectionState(order,'mushroom','right')).toBe('none')
    const first=order.toppings[0]
    order=toggleExtra(order,'mushroom','both')
    expect(order.toppings).toHaveLength(2)
    expect(order.toppings[0]).toBe(first)
    expect(selectedSide(order,'mushroom')).toBe('both')
    expect(toppingPositions(order.toppings[0]!)[0]!.x).toBeLessThan(50)
    expect(toppingPositions(order.toppings[1]!)[0]!.x).toBeGreaterThan(50)
    expect(toggleExtra(order,'mushroom','both').toppings).toHaveLength(0)
  })
  it('permite quitar una mitad sin afectar la otra',()=>{
    const order=addExtra(setMode(newOrder('caprese'),'half'),'olive','both')
    const next=removeExtra(order,'olive','left')
    expect(selectedSide(next,'olive')).toBe('right')
    expect(selectionState(next,'olive','both')).toBe('partial')
    expect(addExtra(order,'olive','right')).toBe(order)
  })
  it('rechaza una posición fuera de la pizza y permite un drop válido',()=>{
    const order=newOrder('caprese')
    expect(validPoint({x:0,y:0})).toBe(false)
    expect(addExtra(order,'olive','whole',{x:0,y:0})).toBe(order)
    expect(addExtra(order,'olive','whole',{x:50,y:50}).toppings).toHaveLength(1)
    expect(sideAt(20)).toBe('left');expect(sideAt(80)).toBe('right')
  })
  it('reparte cada porción en varias piezas estables sin invadir el borde ni la otra mitad',()=>{
    for (const extra of extras) {
      const whole=addExtra(newOrder('caprese'),extra.id,'whole')
      const half=addExtra(setMode(newOrder('caprese'),'half'),extra.id,'both')
      const all=toppingPositions(whole.toppings[0]!)
      expect(all.length).toBeGreaterThanOrEqual(8)
      expect(whole.toppings).toHaveLength(1)
      expect(all).toEqual(toppingPositions(whole.toppings[0]!))
      expect(new Set(all.map(p=>`${p.x},${p.y}`)).size).toBe(all.length)
      expect(new Set(all.map(p=>p.rotation)).size).toBe(all.length)
      for (const [index,topping] of half.toppings.entries()) {
        const pieces=toppingPositions(topping)
        expect(pieces).toHaveLength(all.length/2)
        for (const p of pieces) {
          expect(Math.hypot(p.x-50,p.y-50)+p.size*Math.SQRT1_2).toBeLessThanOrEqual(43)
          expect((p.x-50)*(index===0?-1:1)).toBeGreaterThanOrEqual(p.size*Math.SQRT1_2)
        }
      }
      for (const p of all) expect(Math.hypot(p.x-50,p.y-50)+p.size*Math.SQRT1_2).toBeLessThanOrEqual(43)
      const other=extra.id==='olive'?'bacon':'olive'
      const withExtra=addExtra(whole,other,'whole')
      expect(toppingPositions(withExtra.toppings[0]!)).toEqual(all)
    }
  })
  it('distribuye una porción completa aun si se arrastra cerca del borde',()=>{
    const order=addExtra(setMode(newOrder('caprese'),'half'),'mushroom','right',{x:95,y:50})
    expect(order.toppings).toHaveLength(1)
    const pieces=toppingPositions(order.toppings[0]!)
    expect(pieces.length).toBeGreaterThan(1)
    expect(pieces.every(p=>p.x-p.size*Math.SQRT1_2>=50)).toBe(true)
  })
  it('convierte extras entre entera y mitades sin duplicados',()=>{
    let order=addExtra(newOrder('caprese'),'mozzarella','whole')
    order=setMode(order,'half')
    expect(selectedSide(order,'mozzarella')).toBe('both')
    order=addExtra(order,'bacon','right')
    order=setMode(order,'whole')
    expect(order.toppings).toHaveLength(2)
    expect(selectedSide(order,'bacon')).toBe('whole')
  })
})
