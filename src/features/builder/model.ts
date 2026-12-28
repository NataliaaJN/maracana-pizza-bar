import type { ExtraId, PizzaId } from '../pizza/catalog'

export type Side = 'whole' | 'left' | 'right' | 'both'
export type Placement = { x: number; y: number }
export interface Topping {
  key: number
  id: ExtraId
  side: Side
  position?: Placement
}
export interface PizzaOrder {
  mode: 'whole' | 'half'
  left: PizzaId
  right: PizzaId
  toppings: Topping[]
}
export const newOrder = (pizza: PizzaId): PizzaOrder => ({
  mode: 'whole', left: pizza, right: pizza === 'carbonara' ? 'caprese' : 'carbonara', toppings: [],
})
export const countExtras = (order: PizzaOrder, id: ExtraId, side: Side) =>
  order.toppings.filter(item => item.id === id && item.side === side).length
export const validPoint = ({x,y}: Placement) => Math.hypot(x - 50, y - 50) <= 48
export const sideAt = (x: number): Side => x < 50 ? 'left' : 'right'
export function addExtra(order: PizzaOrder, id: ExtraId, side: Side, position?: Placement): PizzaOrder {
  const target = order.mode === 'whole' ? 'whole' : side === 'whole' ? 'both' : side
  if (countExtras(order, id, target) >= 3 || (position && !validPoint(position))) return order
  const key = order.toppings.reduce((max, topping) => Math.max(max, topping.key), 0) + 1
  return { ...order, toppings: [...order.toppings, {key, id, side:target, position}] }
}
export function removeExtra(order: PizzaOrder, id: ExtraId, side: Side): PizzaOrder {
  const target = order.mode === 'whole' ? 'whole' : side
  const index = order.toppings.findLastIndex(t => t.id === id && t.side === target)
  return index < 0 ? order : {...order,toppings:order.toppings.filter((_,i)=>i!==index)}
}
export function setMode(order: PizzaOrder, mode: PizzaOrder['mode']): PizzaOrder {
  if (mode === order.mode) return order
  const toppings: Topping[] = []
  for (const topping of order.toppings) {
    const side = mode === 'whole' ? 'whole' : 'both'
    if (toppings.filter(t => t.id===topping.id && t.side===side).length < 3)
      toppings.push({...topping, side, position:undefined})
  }
  return {...order,mode,toppings}
}

const points: Placement[] = [{x:35,y:35},{x:65,y:30},{x:32,y:64},{x:61,y:68},{x:50,y:45},{x:24,y:48},{x:74,y:54},{x:47,y:75}]
export function toppingPositions(topping: Topping): Placement[] {
  if (topping.position) return [topping.position]
  const p = points[(topping.key - 1) % points.length]!
  if(topping.side === 'left') return [{x: 18 + p.x*.38, y:p.y}]
  if(topping.side === 'right') return [{x: 50 + p.x*.38, y:p.y}]
  if(topping.side === 'both') return [{x: 18 + p.x*.32, y:p.y}, {x: 52 + p.x*.36, y:100-p.y}]
  return [p]
}
export const sideLabel: Record<Side,string> = {whole:'Pizza entera',left:'Mitad 1',right:'Mitad 2',both:'Ambas mitades'}
