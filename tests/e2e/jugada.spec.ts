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
  await page.getByRole('button',{name:'Jalapeño',exact:true}).last().click()
  await expect(page.locator('.pizza-topping')).toHaveCount(2)
  const jalapeno=page.getByRole('button',{name:'Jalapeño',exact:true})
  await expect(jalapeno).toHaveAttribute('aria-pressed','true')
  await page.getByRole('button',{name:'Mitad 1',exact:true}).click()
  await jalapeno.click()
  await expect(page.locator('.pizza-topping')).toHaveCount(1)
  await page.getByRole('button',{name:'Ambas',exact:true}).click()
  await expect(jalapeno).toHaveAttribute('aria-pressed','mixed')
  await jalapeno.click()
  await expect(page.locator('.pizza-topping')).toHaveCount(2)
  await expect(jalapeno).toHaveAttribute('aria-pressed','true')
  await test.step('arrastra un champiñón a la mitad izquierda',async()=>{
    const mushroom=page.getByRole('button',{name:'Champiñón',exact:true}).first()
    await mushroom.scrollIntoViewIfNeeded()
    const image=(await mushroom.boundingBox())!
    const start={x:image.x+image.width/2,y:image.y+image.height/2}
    let pizza=(await page.locator('[data-pizza-surface]').boundingBox())!
    if(isMobile){
      // Emula un arrastre táctil real a través de CDP, incluyendo el destino flotante.
      const client=await context.newCDPSession(page)
      await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[start]})
      await client.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:start.x,y:start.y-20}]})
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
  if(!isMobile)await test.step('el configurador utiliza el viewport de escritorio sin recortar la pizza ni las acciones',async()=>{
  for(const viewport of [{width:1900,height:861},{width:1440,height:900},{width:1280,height:720},{width:1024,height:600}]){
    await page.setViewportSize(viewport)
    await page.goto('/#alineacion')
    for(const mode of ['Entera','Mitad y mitad']){
      await page.getByRole('button',{name:mode,exact:true}).click()
      await expect(page.getByRole('button',{name:mode,exact:true})).toHaveAttribute('aria-pressed','true')
      const elements=['.builder__copy','[data-pizza-surface]','.subs__actions']
      if(mode==='Mitad y mitad')elements.push('.half-labels')
      for(const selector of elements){
        const bounds=await page.locator(selector).boundingBox()
        expect(bounds,selector).not.toBeNull()
        expect(bounds!.y,selector).toBeGreaterThanOrEqual(0)
        expect(bounds!.y+bounds!.height,selector).toBeLessThanOrEqual(viewport.height+1)
      }
      expect(await page.evaluate(()=>document.documentElement.scrollHeight<=innerHeight+1)).toBe(true)
      expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true)
    }
    await page.getByRole('button',{name:'Pimiento',exact:true}).last().scrollIntoViewIfNeeded()
    await expect(page.getByRole('button',{name:'Continuar'})).toBeVisible()
    expect(await page.evaluate(()=>scrollY)).toBe(0)
  }
  })
  expect(errors).toEqual([])
})
test('acciones iguales y configurador espacioso en móvil',async({page,isMobile,context})=>{
  await page.goto('/#alineacion')
  for(const mode of ['Entera','Mitad y mitad']){
    await page.getByRole('button',{name:mode,exact:true}).click()
    const forward=(await page.getByRole('button',{name:'Continuar'}).boundingBox())!
    const back=(await page.getByRole('button',{name:'Volver al equipo'}).boundingBox())!
    expect(forward.width).toBeCloseTo(back.width,0)
    expect(forward.height).toBeCloseTo(back.height,0)
    if(isMobile){
      const pizza=(await page.locator('[data-pizza-surface]').boundingBox())!
      const list=(await page.locator('.subs__list').boundingBox())!
      expect(pizza.y).toBeGreaterThan(0)
      expect(pizza.y+pizza.height).toBeLessThan(list.y)
      expect(list.y+list.height).toBeLessThanOrEqual(await page.evaluate(()=>innerHeight))
      expect(forward.y-(list.y+list.height)).toBeGreaterThanOrEqual(24)
      expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true)
      expect(await page.locator('.subs__list').evaluate(el=>el.scrollWidth>el.clientWidth)).toBe(true)
      await page.getByRole('button',{name:'Más suplentes'}).click()
      await expect.poll(()=>page.locator('.subs__list').evaluate(el=>el.scrollLeft)).toBeGreaterThan(0)
      const listEl=page.locator('.subs__list')
      await listEl.evaluate(el=>el.scrollTo({left:0,behavior:'instant'}))
      await expect.poll(()=>listEl.evaluate(el=>el.scrollLeft)).toBe(0)
      // A horizontal swipe scrolls rather than selecting a topping.
      const client=await context.newCDPSession(page)
      const y=list.y+list.height/2
      await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:list.x+list.width*.8,y}]})
      for(const delta of [30,60,100,150])await client.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:list.x+list.width*.8-delta,y}]})
      await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
      await client.detach()
      await expect.poll(()=>listEl.evaluate(el=>el.scrollLeft)).toBeGreaterThan(0)
      await expect(page.locator('.pizza-topping')).toHaveCount(0)
      await listEl.evaluate(el=>el.scrollTo({left:0,behavior:'instant'}))
      await expect.poll(()=>listEl.evaluate(el=>el.scrollLeft)).toBe(0)
      await page.getByRole('button',{name:'Continuar'}).scrollIntoViewIfNeeded()
      await expect(page.getByRole('button',{name:'Continuar'})).toBeInViewport()
      await expect(page.getByRole('button',{name:'Volver al equipo'})).toBeInViewport()
      await page.evaluate(()=>window.scrollTo(0,0))
    }
  }
})

test('el configurador respeta los espacios y no recorta contenido en pantallas pequeñas',async({page})=>{
  for(const viewport of [{width:320,height:568},{width:375,height:667},{width:442,height:781},{width:768,height:1024}]){
    await page.setViewportSize(viewport)
    await page.goto('/#alineacion')
    await page.getByRole('button',{name:'Mitad y mitad',exact:true}).click()
    const copy=(await page.locator('.builder__copy').boundingBox())!
    const visual=(await page.locator('.builder__visual').boundingBox())!
    const subs=(await page.locator('.subs').boundingBox())!
    const list=(await page.locator('.subs__list').boundingBox())!
    const actions=(await page.locator('.subs__actions').boundingBox())!
    expect(visual.y-copy.y-copy.height).toBeGreaterThanOrEqual(17)
    expect(subs.y-visual.y-visual.height).toBeGreaterThanOrEqual(17)
    expect(actions.y-list.y-list.height).toBeGreaterThanOrEqual(20)
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true)
    await page.getByRole('button',{name:'Continuar'}).scrollIntoViewIfNeeded()
    await expect(page.getByRole('button',{name:'Volver al equipo'})).toBeInViewport()
  }
})
