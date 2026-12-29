import type { ExtraId, PizzaId } from '../pizza/catalog'

export type Side = 'whole' | 'left' | 'right' | 'both'
type ToppingSide = Exclude<Side, 'both'>
export type SelectionState = 'none' | 'partial' | 'selected'
export type Placement = { x: number; y: number }
export interface Topping {
  key: number
  id: ExtraId
  side: ToppingSide
  position?: Placement
}
export type PizzaSize = 'S' | 'M' | 'L'
export const pizzaSizes = ['S', 'M', 'L'] as const
export interface PizzaOrder {
  size: PizzaSize
  mode: 'whole' | 'half'
  left: PizzaId
  right: PizzaId
  toppings: Topping[]
}
export const newOrder = (pizza: PizzaId): PizzaOrder => ({
  size: 'M', mode: 'whole', left: pizza, right: pizza === 'carbonara' ? 'caprese' : 'carbonara', toppings: [],
})

function targetSides(order: PizzaOrder, side: Side): ToppingSide[] {
  if (order.mode === 'whole') return ['whole']
  return side === 'whole' || side === 'both' ? ['left', 'right'] : [side]
}

export function selectionState(order: PizzaOrder, id: ExtraId, side: Side): SelectionState {
  const targets = targetSides(order, side)
  const selected = targets.filter(target => order.toppings.some(t => t.id === id && t.side === target))
  return selected.length === 0 ? 'none' : selected.length === targets.length ? 'selected' : 'partial'
}

export function selectedSide(order: PizzaOrder, id: ExtraId): Side | undefined {
  if (order.mode === 'whole') return selectionState(order,id,'whole') === 'selected' ? 'whole' : undefined
  const left = selectionState(order,id,'left') === 'selected'
  const right = selectionState(order,id,'right') === 'selected'
  return left && right ? 'both' : left ? 'left' : right ? 'right' : undefined
}

export const validPoint = ({x,y}: Placement) => Math.hypot(x - 50, y - 50) <= 48
export const sideAt = (x: number): ToppingSide => x < 50 ? 'left' : 'right'

export function addExtra(order: PizzaOrder, id: ExtraId, side: Side, position?: Placement): PizzaOrder {
  if (position && !validPoint(position)) return order
  const targets = targetSides(order, side).filter(target => !order.toppings.some(t => t.id === id && t.side === target))
  if (!targets.length) return order
  let key = order.toppings.reduce((max, topping) => Math.max(max, topping.key), 0)
  return { ...order, toppings: [...order.toppings, ...targets.map(target => ({
    key: ++key, id, side: target,
    position: position && (target === 'whole' || target === sideAt(position.x)) ? position : undefined,
  }))] }
}

export function removeExtra(order: PizzaOrder, id: ExtraId, side: Side): PizzaOrder {
  const targets = targetSides(order,side)
  const toppings = order.toppings.filter(t => t.id !== id || !targets.includes(t.side))
  return toppings.length === order.toppings.length ? order : {...order,toppings}
}

export function toggleExtra(order: PizzaOrder, id: ExtraId, side: Side): PizzaOrder {
  return selectionState(order,id,side) === 'selected' ? removeExtra(order,id,side) : addExtra(order,id,side)
}

export function setMode(order: PizzaOrder, mode: PizzaOrder['mode']): PizzaOrder {
  if (mode === order.mode) return order
  // Whole -> both halves; halves -> union of selected ingredients, without duplicates.
  let next: PizzaOrder = {...order,mode,toppings:[]}
  for (const id of new Set(order.toppings.map(t => t.id))) next = addExtra(next,id,mode === 'whole' ? 'whole' : 'both')
  return next
}

const points: Placement[] = [{x:35,y:35},{x:65,y:30},{x:32,y:64},{x:61,y:68},{x:50,y:45},{x:24,y:48},{x:74,y:54},{x:47,y:75}]
export function toppingPositions(topping: Topping): Placement[] {
  if (topping.position) return [topping.position]
  const p = points[(topping.key - 1) % points.length]!
  if(topping.side === 'left') return [{x: 18 + p.x*.38, y:p.y}]
  if(topping.side === 'right') return [{x: 50 + p.x*.38, y:p.y}]
  return [p]
}
export const sideLabel: Record<Side,string> = {whole:'Pizza entera',left:'Mitad 1',right:'Mitad 2',both:'Ambas mitades'}
