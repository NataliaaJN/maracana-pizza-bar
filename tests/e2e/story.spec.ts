import { test, expect } from '@playwright/test'

test('revela un único futbolín, mueve solo la pizza y aterriza en la carta existente', async ({ page }) => {
  await page.goto('/')
  const stage = page.locator('.story-stage')
  const story = page.locator('.landing-story')
  const table = page.locator('.foosball-world')
  const flight = page.locator('.pizza-flight')
  const target = page.locator('.carta-destination .builder__visual [data-pizza-surface]')
  const scrollScreens = async (screens: number) => {
    await stage.evaluate((el, n) => window.scrollTo(0, el.clientHeight * n), screens)
  }
  const pose = (el: typeof table) => el.evaluate(e => ({
    x: parseFloat((e as HTMLElement).style.getPropertyValue('--x')),
    y: parseFloat((e as HTMLElement).style.getPropertyValue('--y')),
    size: parseFloat((e as HTMLElement).style.getPropertyValue('--size')),
    angle: parseFloat((e as HTMLElement).style.getPropertyValue('--angle')),
  }))
  await expect(stage).toHaveAttribute('data-phase', 'hero')
  await expect(page.locator('.hero-photo img')).toHaveAttribute('src', /hero(?:-desktop)?\.webp$/)
  await expect(page.locator('.hero-photo')).toHaveCSS('opacity','1')
  await expect(flight).toHaveCSS('opacity','0')
  await expect(page.getByRole('heading', { name: 'El sabor juega en equipo.' })).toBeVisible()
  expect(await story.evaluate(el => el.clientHeight > innerHeight * 2)).toBe(true)
  await expect.poll(async () => (await pose(table)).size).toBeGreaterThan(0)
  const initial = await pose(table)
  await scrollScreens(.5)
  await expect.poll(async () => (await pose(table)).size).toBeLessThan(initial.size)
  await scrollScreens(1)
  await expect(stage).toHaveAttribute('data-phase', 'table')
  await expect(page.locator('.hero-photo')).toHaveCSS('opacity','0')
  await expect(flight).toHaveCSS('opacity','1')
  const revealedTable = await pose(table)
  const revealedPizza = await flight.boundingBox()
  expect(revealedTable.angle).toBe(0)
  expect(revealedPizza).not.toBeNull()
  expect(await stage.evaluate(el => Math.abs(el.getBoundingClientRect().top))).toBeLessThan(2)
  await scrollScreens(1.2)
  await expect(stage).toHaveAttribute('data-phase', 'departure')
  expect(await pose(table)).toEqual(revealedTable)
  expect((await flight.boundingBox())!.y).toBeGreaterThan(revealedPizza!.y + 10)
  await scrollScreens(1.85)
  await expect(stage).toHaveAttribute('data-phase', 'transfer')
  expect(await pose(table)).toEqual(revealedTable)
  await expect(target).toHaveCSS('visibility', 'hidden')
  await story.evaluate(el => window.scrollTo(0, el.clientHeight))
  await expect(stage).toHaveAttribute('data-phase', 'carta')
  await expect(page).toHaveURL(/#carta$/)
  await expect(target).toHaveCSS('visibility', 'visible')
  await expect(flight).toHaveCSS('opacity', '0')
  await expect(page.getByRole('heading', { name: 'La alineación. Caprese' })).toBeVisible()
  const landedPizza = (await target.boundingBox())!
  const flightBox = (await flight.boundingBox())!
  for (const key of ['x', 'y', 'width', 'height'] as const) {
    expect(flightBox[key]).toBeCloseTo(landedPizza[key], 0)
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true)
  // Reversing the scroll returns the same pizza to the same table.
  await scrollScreens(0)
  await expect(stage).toHaveAttribute('data-phase', 'hero')
  await expect.poll(() => pose(table)).toEqual(initial)
  await page.getByRole('button', { name: 'Ver carta' }).click()
  await expect(page).toHaveURL(/#carta$/)
  await expect(page.locator('.landing-experience')).toHaveCount(0)
  await expect(page.getByRole('heading', { name: 'La alineación. Caprese' })).toBeVisible()
  expect(await page.evaluate(() => scrollY)).toBe(0)
  const direct = page.locator('.builder__visual [data-pizza-surface]')
  await expect.poll(async () => {
    const directPizza = (await direct.boundingBox())!
    return Math.max(...(['x', 'y', 'width', 'height'] as const).map(key => Math.abs(directPizza[key] - landedPizza[key])))
  }).toBeLessThan(.5)
})

test('permite saltar la introducción y respeta la preferencia de movimiento reducido', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await expect(page.locator('.landing-experience')).not.toHaveClass(/story--motion/)
  await expect(page.locator('.hero-photo img')).toBeVisible()
  await expect(page.locator('.foosball-world')).toHaveCSS('opacity','0')
  await expect(page.locator('.pizza-flight')).not.toBeVisible()
  await page.getByRole('button', { name: 'Ver carta' }).click()
  await expect(page.getByRole('heading', { name: 'La alineación. Caprese' })).toBeVisible()
})

test('la pizza configurada pasa por la pala y la caja antes de mostrar el resumen', async ({page}) => {
  await page.goto('/#carta')
  await page.getByRole('button',{name:'Champiñón',exact:true}).click()
  await page.getByRole('button',{name:/Continuar pedido/}).click()
  const scene = page.locator('.packaging')
  await expect(scene).toHaveAttribute('data-phase','serving')
  await expect(scene.locator('.pizza-topping[data-extra-id="mushroom"]')).toHaveCount(10)
  await expect(page.getByRole('button',{name:'Ver resumen directamente →'})).toBeVisible()
  await expect(scene).toHaveAttribute('data-phase','withdraw')
  await expect(scene).toHaveAttribute('data-phase','closing')
  await expect(scene).toHaveAttribute('data-phase','closed')
  await expect(page.getByRole('heading',{name:'¡Gol!'})).toBeVisible()
  await expect(page.locator('.ticket')).toContainText('Champiñón')
  await expect(page.getByRole('button',{name:'Pedir ahora'})).toBeInViewport()
})

test('permite saltar el cierre y evita la secuencia con movimiento reducido', async ({page}) => {
  await page.goto('/#carta')
  await page.getByRole('button',{name:/Continuar pedido/}).click()
  await page.getByRole('button',{name:'Ver resumen directamente →'}).click()
  await expect(page.locator('.packaging')).toHaveAttribute('data-phase','closed')
  await expect(page.getByRole('heading',{name:'¡Gol!'})).toBeVisible()
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.getByRole('button',{name:'Volver a la carta'}).click()
  await page.getByRole('button',{name:/Continuar pedido/}).click()
  await expect(page.locator('.packaging')).toHaveAttribute('data-phase','closed')
  await expect(page.getByRole('button',{name:'Ver resumen directamente →'})).toHaveCount(0)
})
