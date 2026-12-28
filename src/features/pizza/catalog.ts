/** Datos de demostración. Mantener el catálogo separado de las vistas para sustituirlo por el real. */
export const asset = (name: string) => `${import.meta.env.BASE_URL}assets/${name}.webp`
export const pizzas = [
  { id: 'muzza', name: 'Muzza', description: 'Tomate, mozzarella fundida y un toque de orégano.', ingredients: ['Tomate', 'Mozzarella', 'Orégano'] },
  { id: 'caprese', name: 'Caprese', description: 'La frescura del tomate cherry, la cremosidad de la muzza y el aroma de la albahaca.', ingredients: ['Tomate cherry', 'Mozzarella', 'Albahaca'] },
  { id: 'carbonara', name: 'Carbonara', description: 'Base cremosa, bacon y parmesano.', ingredients: ['Crema', 'Bacon', 'Parmesano'] },
  { id: 'diavola', name: 'Diavola', description: 'Salami picante, tomate y mozzarella.', ingredients: ['Salami', 'Tomate', 'Mozzarella'] },
] as const
export type PizzaId = typeof pizzas[number]['id']
export const getPizza = (id: PizzaId) => pizzas.find(pizza => pizza.id === id)!
export const extras = [
  { id: 'mushroom', name: 'Champiñón' },
  { id: 'jalapeno', name: 'Jalapeño' },
  { id: 'mozzarella', name: 'Mozzarella extra' },
  { id: 'onion', name: 'Cebolla' },
  { id: 'bacon', name: 'Bacon' },
  { id: 'olive', name: 'Aceituna' },
  { id: 'pepper', name: 'Pimiento' },
] as const
export type ExtraId = typeof extras[number]['id']
