import {describe,expect,it} from 'vitest'
import {activePizza,addPizza,duplicatePizza,newCart,pizzaName,removePizza,selectPizza,updatePizza} from './cart'
import {addExtra,setMode} from './model'
describe('pedido de varias pizzas',()=>{
  it('mantiene sabor, tamaño y extras independientes al cambiar de pizza',()=>{
    let cart=newCart()
    cart=updatePizza(cart,addExtra({...activePizza(cart),size:'M'},'mushroom','whole'))
    cart=addPizza(cart,'diavola')
    expect(activePizza(cart).size).toBe('M')
    expect(activePizza(cart).toppings).toHaveLength(0)
    cart=updatePizza(cart,{...activePizza(cart),size:'L'})
    cart=addPizza(cart,'carbonara')
    cart=updatePizza(cart,{...setMode(activePizza(cart),'half'),right:'muzza',size:'S'})
    expect(pizzaName(activePizza(cart))).toBe('½ Carbonara + ½ Muzza')
    expect(cart.items.map(i=>i.pizza.size)).toEqual(['M','L','S'])
    cart=selectPizza(cart,1)
    expect(activePizza(cart).toppings[0]?.id).toBe('mushroom')
    expect(activePizza(cart).left).toBe('caprese')
  })
  it('duplica la configuración sin compartir extras y elimina de forma segura',()=>{
    let cart=updatePizza(newCart(),addExtra(activePizza(newCart()),'olive','whole',{x:40,y:40}))
    cart=duplicatePizza(cart)
    expect(activePizza(cart)).toEqual(cart.items[0]?.pizza)
    expect(activePizza(cart).toppings[0]).not.toBe(cart.items[0]?.pizza.toppings[0])
    cart=removePizza(cart,cart.activeId)
    expect(cart.activeId).toBe(1)
    expect(removePizza(cart,1)).toBe(cart)
  })
})
