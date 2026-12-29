import { getPizza, type PizzaId } from '../pizza/catalog'
import { newOrder, type PizzaOrder } from './model'

export interface CartItem { id: number; pizza: PizzaOrder }
export interface Cart { items: CartItem[]; activeId: number; nextId: number }

export const newCart = (): Cart => ({ items: [{ id: 1, pizza: newOrder('caprese') }], activeId: 1, nextId: 2 })
export const activePizza = (cart: Cart): PizzaOrder => cart.items.find(item => item.id === cart.activeId)!.pizza
export const pizzaName = (pizza: PizzaOrder): string => pizza.mode === 'whole'
  ? getPizza(pizza.left).name
  : '½ ' + getPizza(pizza.left).name + ' + ½ ' + getPizza(pizza.right).name

export function selectPizza(cart: Cart, id: number): Cart {
  return cart.items.some(item => item.id === id) ? {...cart, activeId: id} : cart
}
export function updatePizza(cart: Cart, pizza: PizzaOrder): Cart {
  return {...cart, items: cart.items.map(item => item.id === cart.activeId ? {...item, pizza} : item)}
}
export function addPizza(cart: Cart, flavor: PizzaId = 'caprese'): Cart {
  return {...cart, items: [...cart.items, {id: cart.nextId, pizza: newOrder(flavor)}], activeId: cart.nextId, nextId: cart.nextId + 1}
}
export function duplicatePizza(cart: Cart): Cart {
  const pizza = activePizza(cart)
  const copy = {...pizza, toppings: pizza.toppings.map(topping => ({...topping, position: topping.position && {...topping.position}}))}
  return {...cart, items: [...cart.items, {id: cart.nextId, pizza: copy}], activeId: cart.nextId, nextId: cart.nextId + 1}
}
export function removePizza(cart: Cart, id: number): Cart {
  if (cart.items.length <= 1) return cart
  const index = cart.items.findIndex(item => item.id === id)
  if (index < 0) return cart
  const items = cart.items.filter(item => item.id !== id)
  return {...cart, items, activeId: cart.activeId === id ? items[Math.min(index, items.length - 1)]!.id : cart.activeId}
}
