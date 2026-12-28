import { expect,test } from '@playwright/test'
test('recorre la carta, personaliza las mitades y revisa el ticket',async({page,isMobile,context})=>{
  const errors:string[]=[]
  page.on('pageerror',error=>errors.push(error.message))
  await page.goto('/')
  await page.getByRole('button',{name:'Ver carta'}).click()
  await expect(page.getByRole('heading',{name:'El equipo Caprese.'})).toBeVisible()
  await page.getByRole('button',{name:'Pizza siguiente'}).click()
  await expect(page.getByRole('heading',{name:'El equipo Carbonara.'})).toBeVisible()
  await page.getByRole('button',{name:'Pizza anterior'}).click()
  await page.getByRole('button',{name:'Ver pizza'}).click()
  await page.getByRole('button',{name:'Mitad y mitad'}).click()
  await page.getByRole('button',{name:'Ambas',exact:true}).click()
  await page.getByRole('button',{name:'Añadir Jalapeño'}).last().click()
  await expect(page.locator('.pizza-topping')).toHaveCount(2)
  await test.step('arrastra un champiñón a la mitad izquierda',async()=>{
    const mushroom=page.getByRole('button',{name:'Añadir Champiñón'}).first()
    await mushroom.scrollIntoViewIfNeeded()
    const image=(await mushroom.boundingBox())!
    const start={x:image.x+image.width/2,y:image.y+image.height/2}
    let pizza=(await page.locator('[data-pizza-surface]').boundingBox())!
    if(isMobile){
      // Emula un arrastre táctil real a través de CDP, incluyendo el destino flotante.
      const client=await context.newCDPSession(page)
      await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[start]})
      await client.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:start.x+12,y:start.y-10}]})
      const mini=page.locator('.mobile-drop-target [data-pizza-surface]')
      if(await mini.isVisible())pizza=(await mini.boundingBox())!
      await client.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:pizza.x+pizza.width*.3,y:pizza.y+pizza.height*.5}]})
      await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
      await client.detach()
    }else{
      await page.mouse.move(start.x,start.y)
      await page.mouse.down()
      await page.mouse.move(pizza.x+pizza.width*.3,pizza.y+pizza.height*.5,{steps:10})
      await page.mouse.up()
    }
    await expect(page.locator('.pizza-topping')).toHaveCount(3)
    await expect(page.getByRole('button',{name:'Mitad 1',exact:true})).toHaveAttribute('aria-pressed','true')
  })
  await page.getByRole('button',{name:'Continuar'}).click()
  await expect(page.getByRole('heading',{name:'¡Gol!'})).toBeVisible()
  await expect(page.locator('.goal__background')).toBeVisible()
  await expect.poll(()=>page.locator('.goal__background').evaluate((image:HTMLImageElement)=>image.naturalWidth)).toBeGreaterThan(0)
  await expect(page.locator('.goal__pizza .pizza-topping')).toHaveCount(3)
  await expect(page.locator('.ticket')).toContainText('Caprese')
  await expect(page.locator('.ticket')).toContainText('Carbonara')
  await expect(page.locator('.ticket')).toContainText('Jalapeño')
  await expect(page.locator('.ticket')).toContainText('Champiñón')
  await page.getByRole('button',{name:'Pedir ahora'}).click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.getByRole('button',{name:'Entendido'}).click()
  await expect(page.getByRole('dialog')).not.toBeVisible()
  await expect(page.getByRole('heading',{name:'¡Gol!'})).toBeVisible()
  expect(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await page.getByRole('button',{name:'Editar mi jugada'}).click()
  await expect(page.getByRole('button',{name:'Mitad y mitad'})).toHaveAttribute('aria-pressed','true')
  await expect(page.locator('.pizza-topping')).toHaveCount(3)
  expect(errors).toEqual([])
})

