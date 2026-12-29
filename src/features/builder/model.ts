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

// A topping represents one portion in the order. The preview spreads that portion
// into small, ingredient-specific clusters without creating extra order items.
const portions: Record<ExtraId, { perHalf: number; size: number }> = {
  mushroom: { perHalf: 5, size: 12 },
  jalapeno: { perHalf: 6, size: 9 },
  mozzarella: { perHalf: 4, size: 12 },
  onion: { perHalf: 5, size: 11 },
  bacon: { perHalf: 6, size: 10 },
  olive: { perHalf: 6, size: 8 },
  pepper: { perHalf: 5, size: 11 },
}

export type ToppingPiece = Placement & { size: number; rotation: number }

function randomFor(seed: string) {
  let state = 2166136261
  for (const char of seed) state = Math.imul(state ^ char.charCodeAt(0), 16777619) >>> 0
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    return state / 4294967296
  }
}

export function toppingPositions(topping: Topping): ToppingPiece[] {
  const {perHalf, size} = portions[topping.id]
  const side = topping.side
  const random = randomFor(`${topping.id}:${side}`)
  const pieces: ToppingPiece[] = []
  // Keep even the rotated square of the sprite clear of the crust and half seam.
  // Best-candidate sampling avoids clumps and leaves irregular, natural spacing.
  const maxSize = size * 1.15
  const clearance = maxSize * Math.SQRT1_2
  const radius = 43 - clearance
  const sign = side === 'left' ? -1 : 1
  const count = side === 'whole' ? perHalf * 2 : perHalf
  for (let i = 0; i < count; i++) {
    let best: Placement | undefined
    let bestScore = -1
    for (let j = 0; j < 80; j++) {
      const angle = random() * Math.PI * 2
      const distance = radius * Math.sqrt(random())
      const candidate = {x: 50 + Math.cos(angle) * distance, y: 50 + Math.sin(angle) * distance}
      if (side !== 'whole' && (candidate.x - 50) * sign < clearance) continue
      const score = pieces.length
        ? Math.min(...pieces.map(p => Math.hypot(p.x - candidate.x, p.y - candidate.y)))
        : random()
      if (score > bestScore) { best = candidate; bestScore = score }
    }
    // The midpoint of the half is always a valid fallback.
    const point = best ?? {x: side === 'whole' ? 50 : 50 + sign * (radius + clearance) / 2, y: 50}
    pieces.push({
      ...point,
      size: size * (.84 + random() * .31),
      rotation: random() * 360 - 180,
    })
  }
  return pieces
}
export const sideLabel: Record<Side,string> = {whole:'Pizza entera',left:'Mitad 1',right:'Mitad 2',both:'Ambas mitades'}
