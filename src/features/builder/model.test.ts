import {describe,expect,it} from 'vitest'
import {addExtra,countExtras,newOrder,removeExtra,setMode,sideAt,toppingPositions,validPoint} from './model'

describe('configurador de pizzas',()=>{
  it('inicia con sabores distintos y sin extras',()=>{
    const order=newOrder('caprese')
    expect(order.mode).toBe('whole')
    expect(order.right).toBe('carbonara')
    expect(order.toppings).toEqual([])
  })
  it('añade y elimina una unidad de extra sin mutar el pedido original',()=>{
    const original=newOrder('caprese')
    const added=addExtra(original,'jalapeno','whole')
    expect(countExtras(added,'jalapeno','whole')).toBe(1)
    expect(original.toppings).toHaveLength(0)
    expect(removeExtra(added,'jalapeno','whole').toppings).toHaveLength(0)
  })
  it('limita cada extra a tres unidades por destino',()=>{
    let order=newOrder('caprese')
    for(let i=0;i<5;i++)order=addExtra(order,'bacon','whole')
    expect(countExtras(order,'bacon','whole')).toBe(3)
  })
  it('asigna cada mitad y distribuye extras de ambas mitades',()=>{
    let order=setMode(newOrder('caprese'),'half')
    order=addExtra(order,'mushroom','left',{x:30,y:50})
    order=addExtra(order,'jalapeno','both')
    expect(countExtras(order,'mushroom','left')).toBe(1)
    expect(countExtras(order,'mushroom','right')).toBe(0)
    const points=toppingPositions(order.toppings[1]!)
    expect(points).toHaveLength(2)
    expect(points[0]!.x).toBeLessThan(50)
    expect(points[1]!.x).toBeGreaterThan(50)
  })
  it('rechaza una posición fuera de la pizza y permite un drop válido',()=>{
    const order=newOrder('caprese')
    expect(validPoint({x:0,y:0})).toBe(false)
    expect(addExtra(order,'olive','whole',{x:0,y:0})).toBe(order)
    expect(addExtra(order,'olive','whole',{x:50,y:50}).toppings).toHaveLength(1)
    expect(sideAt(20)).toBe('left');expect(sideAt(80)).toBe('right')
  })
  it('convierte extras entre entera y mitades manteniendo el límite',()=>{
    let order=addExtra(newOrder('caprese'),'mozzarella','whole')
    order=setMode(order,'half')
    expect(countExtras(order,'mozzarella','both')).toBe(1)
    order=setMode(order,'whole')
    expect(countExtras(order,'mozzarella','whole')).toBe(1)
  })
})
