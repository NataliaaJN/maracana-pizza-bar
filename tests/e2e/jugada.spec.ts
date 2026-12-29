import { expect,test } from '@playwright/test'
test('recorre la carta, personaliza las mitades y revisa el ticket',async({page,isMobile,context})=>{
  const errors:string[]=[]
  page.on('pageerror',error=>errors.push(error.message))
  await page.goto('/')
  await page.getByRole('button',{name:'Ver carta'}).click()
  await expect(page.getByRole('heading',{name:'La alineación. Caprese'})).toBeVisible()
  await page.getByRole('button',{name:'Pizza siguiente'}).click()
  await expect(page.getByRole('heading',{name:'La alineación. Carbonara'})).toBeVisible()
  await page.getByRole('button',{name:'Pizza anterior'}).click()
  await page.getByRole('button',{name:'Mitad y mitad'}).click()
  await page.getByRole('button',{name:'Ambas',exact:true}).click()
  await page.getByRole('button',{name:'Jalapeño',exact:true}).last().click()
  await expect(page.locator('.pizza-topping')).toHaveCount(12)
  const jalapeno=page.getByRole('button',{name:'Jalapeño',exact:true})
  await expect(jalapeno).toHaveAttribute('aria-pressed','true')
  await page.getByRole('button',{name:'Mitad 1',exact:true}).click()
  await jalapeno.click()
  await expect(page.locator('.pizza-topping')).toHaveCount(6)
  await page.getByRole('button',{name:'Ambas',exact:true}).click()
  await expect(jalapeno).toHaveAttribute('aria-pressed','mixed')
  await jalapeno.click()
  await expect(page.locator('.pizza-topping')).toHaveCount(12)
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
    await expect(page.locator('.pizza-topping')).toHaveCount(17)
    await expect(page.getByRole('button',{name:'Mitad 1',exact:true})).toHaveAttribute('aria-pressed','true')
  })
  await page.getByRole('button',{name:/Continuar pedido/}).click()
  await expect(page.getByRole('heading',{name:'¡Gol!'})).toBeVisible()
  await expect(page.locator('.goal__background')).toBeVisible()
  await expect.poll(()=>page.locator('.goal__background').evaluate((image:HTMLImageElement)=>image.naturalWidth)).toBeGreaterThan(0)
  await expect(page.locator('.goal__pizza .pizza-topping')).toHaveCount(17)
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
  await page.getByRole('button',{name:'Editar pizza 1'}).click()
  await expect(page.getByRole('button',{name:'Mitad y mitad'})).toHaveAttribute('aria-pressed','true')
  await expect(page.locator('.pizza-topping')).toHaveCount(17)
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
        expect(bounds!.y+bounds!.height,selector).toBeLessThanOrEqual(Math.max(640,viewport.height)+1)
      }
      expect(await page.evaluate(()=>document.documentElement.scrollHeight<=Math.max(640,innerHeight)+1)).toBe(true)
      expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true)
    }
    await page.getByRole('button',{name:'Pimiento',exact:true}).last().scrollIntoViewIfNeeded()
    await expect(page.getByRole('button',{name:/Continuar pedido/})).toBeVisible()
    if(viewport.height>=640)expect(await page.evaluate(()=>scrollY)).toBe(0)
  }
  })
  expect(errors).toEqual([])
})
test('acción principal y configurador espacioso en móvil',async({page,isMobile,context})=>{
  await page.goto('/#alineacion')
  for(const mode of ['Entera','Mitad y mitad']){
    await page.getByRole('button',{name:mode,exact:true}).click()
    const forward=(await page.getByRole('button',{name:/Continuar pedido/}).boundingBox())!
    expect(forward.width).toBeGreaterThan(200)
    if(isMobile){
      const pizza=(await page.locator('[data-pizza-surface]').boundingBox())!
      const list=(await page.locator('.subs__list').boundingBox())!
      expect(pizza.y).toBeGreaterThan(0)
      expect(pizza.y+pizza.height).toBeLessThan(list.y)
      await page.locator('.subs__list').scrollIntoViewIfNeeded()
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
      const visibleList=(await page.locator('.subs__list').boundingBox())!
      const y=visibleList.y+visibleList.height/2
      await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:list.x+list.width*.8,y}]})
      for(const delta of [30,60,100,150])await client.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:list.x+list.width*.8-delta,y}]})
      await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
      await client.detach()
      await expect.poll(()=>listEl.evaluate(el=>el.scrollLeft)).toBeGreaterThan(0)
      await expect(page.locator('.pizza-topping')).toHaveCount(0)
      await listEl.evaluate(el=>el.scrollTo({left:0,behavior:'instant'}))
      await expect.poll(()=>listEl.evaluate(el=>el.scrollLeft)).toBe(0)
      await page.getByRole('button',{name:/Continuar pedido/}).scrollIntoViewIfNeeded()
      await expect(page.getByRole('button',{name:/Continuar pedido/})).toBeInViewport()
      await expect(page.getByRole('button',{name:/Continuar pedido/})).toBeInViewport()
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
    await page.getByRole('button',{name:/Continuar pedido/}).scrollIntoViewIfNeeded()
    await expect(page.getByRole('button',{name:/Continuar pedido/})).toBeInViewport()
  }
})

test('configura tres pizzas independientes y permite editar, duplicar y eliminar',async({page})=>{
  await page.goto('/#carta')
  const tabs=page.getByRole('group',{name:'Pizzas del pedido'})
  await page.getByRole('button',{name:'Champiñón',exact:true}).click()
  await page.getByRole('button',{name:'Añadir pizza'}).click()
  await page.getByRole('button',{name:'Diavola',exact:true}).click()
  await page.getByRole('button',{name:'L',exact:true}).click()
  await page.getByRole('button',{name:'Añadir pizza'}).click()
  await page.getByRole('button',{name:'Mitad y mitad',exact:true}).click()
  await page.getByRole('combobox',{name:'Sabor de la mitad 1'}).click()
  await page.getByRole('option',{name:'Carbonara',exact:true}).click()
  await page.getByRole('combobox',{name:'Sabor de la mitad 2'}).click()
  await page.getByRole('option',{name:'Muzza',exact:true}).click()
  await page.getByRole('button',{name:'S',exact:true}).click()
  await expect(tabs.getByRole('button',{name:'Pizza 3: ½ Carbonara + ½ Muzza S'})).toHaveAttribute('aria-pressed','true')
  await tabs.getByRole('button',{name:'Pizza 1: Caprese M'}).click()
  await expect(page.getByRole('button',{name:'Champiñón',exact:true})).toHaveAttribute('aria-pressed','true')
  await expect(page.getByRole('button',{name:'M',exact:true})).toHaveAttribute('aria-pressed','true')
  await page.getByRole('button',{name:'Duplicar pizza activa'}).click()
  await expect(tabs.getByRole('button')).toHaveCount(4)
  await page.getByRole('button',{name:'Eliminar pizza activa'}).click()
  await expect(tabs.getByRole('button')).toHaveCount(3)
  await page.getByRole('button',{name:/Continuar pedido/}).click()
  await expect(page.locator('.ticket')).toContainText('Caprese · M')
  await expect(page.locator('.ticket')).toContainText('Diavola · L')
  await expect(page.locator('.ticket')).toContainText('½ Carbonara + ½ Muzza · S')
  await page.getByRole('button',{name:'Editar pizza 2'}).click()
  await expect(page.getByRole('button',{name:'L',exact:true})).toHaveAttribute('aria-pressed','true')
  await expect(page.getByRole('button',{name:'Champiñón',exact:true})).toHaveAttribute('aria-pressed','false')
})

test('mantiene los controles anclados al cambiar de formato y no duplica sabores',async({page})=>{
  for(const viewport of [{width:1440,height:900},{width:1024,height:600},{width:375,height:667},{width:320,height:568}]){
    await page.setViewportSize(viewport)
    await page.goto('/#carta')
    await page.evaluate(()=>document.fonts.ready)
    const heading=page.getByRole('heading',{level:1})
    const format=page.getByRole('group',{name:'Formato de pizza'})
    const size=page.getByRole('group',{name:'Tamaño de pizza'})
    const flavors=page.getByRole('group',{name:'Sabores de pizza'})
    const halves=page.locator('.half-select [role="combobox"]')
    const positions=()=>Promise.all([heading,size,format].map(el=>el.evaluate(node=>node.getBoundingClientRect().top+window.scrollY)))
    await expect(heading).toHaveText(/La alineación\.\s*Caprese/)
    await expect(flavors).toBeVisible()
    await expect(halves).toHaveCount(0)
    const before=await positions()
    const gap=await flavors.evaluate(el=>el.getBoundingClientRect().top-document.querySelector('[aria-label="Formato de pizza"]')!.getBoundingClientRect().bottom)
    expect(gap).toBeGreaterThanOrEqual(viewport.width>=851&&viewport.height>700?32:24)
    await format.getByRole('button',{name:'Mitad y mitad',exact:true}).click()
    await expect(heading).toHaveText(/Mitad y\s*mitad\./)
    await expect(flavors).toHaveCount(0)
    await expect(halves).toHaveCount(2)
    const after=await positions()
    after.forEach((value,i)=>expect(Math.abs(value-before[i]!)).toBeLessThanOrEqual(1))
    await format.getByRole('button',{name:'Entera',exact:true}).click()
    await expect(flavors).toBeVisible()
    await expect(halves).toHaveCount(0)
  }
})

test('selector de sabores accesible: teclado, selección y cierre',async({page})=>{
  await page.goto('/#carta')
  await page.getByRole('button',{name:'Mitad y mitad',exact:true}).click()
  const first=page.getByRole('combobox',{name:'Sabor de la mitad 1'})
  const second=page.getByRole('combobox',{name:'Sabor de la mitad 2'})
  await first.click()
  await expect(first).toHaveAttribute('aria-expanded','true')
  await expect(page.getByRole('option',{name:'Caprese',exact:true})).toHaveAttribute('aria-selected','true')
  await first.press('End')
  await first.press('Enter')
  await expect(first).toHaveText('Diavola')
  await expect(first).toHaveAttribute('aria-expanded','false')
  await expect(first).toBeFocused()
  await first.press('ArrowDown')
  await first.press('Escape')
  await expect(first).toHaveAttribute('aria-expanded','false')
  await expect(first).toHaveText('Diavola')
  await first.click()
  await second.click()
  await expect(first).toHaveAttribute('aria-expanded','false')
  await expect(second).toHaveAttribute('aria-expanded','true')
  await page.getByRole('option',{name:'Muzza',exact:true}).click()
  await expect(second).toHaveText('Muzza')
  await expect(second).toHaveAttribute('aria-expanded','false')
  await expect(page.getByRole('listbox')).toHaveCount(0)
})

test('una selección reparte una porción completa y la retira sin duplicar extras',async({page})=>{
  await page.goto('/#carta')
  const mushroom=page.getByRole('button',{name:'Champiñón',exact:true})
  const pieces=page.locator('.pizza-topping[data-extra-id="mushroom"]')
  await mushroom.click()
  await expect(mushroom).toHaveAttribute('aria-pressed','true')
  await expect(pieces).toHaveCount(10)
  const positions=()=>pieces.evaluateAll(elements=>elements.map(el=>({
    x:(el as HTMLElement).style.left,y:(el as HTMLElement).style.top,
  })))
  const original=await positions()
  expect(new Set(original.map(p=>p.x+':'+p.y)).size).toBe(10)
  await page.getByRole('button',{name:'Jalapeño',exact:true}).click()
  expect(await positions()).toEqual(original)
  await mushroom.click()
  await expect(pieces).toHaveCount(0)
  await expect(mushroom).toHaveAttribute('aria-pressed','false')
  await mushroom.click()
  await expect(pieces).toHaveCount(10)
  expect(await positions()).toEqual(original)
  await page.getByRole('button',{name:/Continuar pedido/}).click()
  await expect(page.locator('.ticket li').filter({hasText:'Champiñón'})).toHaveCount(1)
  await expect(page.locator('.goal__pizza .pizza-topping[data-extra-id="mushroom"]')).toHaveCount(10)
})

test('la confirmación cabe en el viewport y sólo el ticket desplaza pedidos largos',async({page,isMobile})=>{
  test.setTimeout(60_000)
  await page.emulateMedia({reducedMotion:'reduce'})
  const viewports=isMobile
    ? [{width:375,height:667},{width:393,height:852},{width:768,height:1024}]
    : [{width:1900,height:866},{width:1440,height:900},{width:1280,height:720},{width:1024,height:600},{width:2560,height:800}]
  const assertFits=async()=>{
    await expect(page.getByRole('heading',{name:'¡Gol!'})).toBeVisible()
    await page.evaluate(()=>document.fonts.ready)
    const result=await page.evaluate(()=>{
      const bounds=(selector:string)=>{
        const rect=document.querySelector(selector)!.getBoundingClientRect()
        return {top:rect.top,bottom:rect.bottom,left:rect.left,right:rect.right}
      }
      return {
        width:innerWidth,height:innerHeight,
        scrollHeight:document.documentElement.scrollHeight,
        scrollWidth:document.documentElement.scrollWidth,
        header:bounds('.site-header nav'),
        heading:bounds('.goal__copy'),
        pizza:bounds('.goal__pizza-angle'),
        ticket:bounds('.ticket'),
        actions:bounds('.goal__actions'),
        editListHeight:document.querySelector('.ticket__items')!.clientHeight,
      }
    })
    expect(result.scrollHeight).toBeLessThanOrEqual(result.height+1)
    expect(result.scrollWidth).toBeLessThanOrEqual(result.width+1)
    expect(result.heading.top).toBeGreaterThanOrEqual(result.header.bottom-2)
    expect(result.ticket.top).toBeGreaterThanOrEqual(result.heading.bottom)
    expect(result.ticket.bottom).toBeLessThanOrEqual(result.actions.top)
    expect(result.actions.bottom).toBeLessThanOrEqual(result.height)
    expect(result.pizza.top).toBeGreaterThanOrEqual(0)
    expect(result.pizza.bottom).toBeLessThanOrEqual(result.height)
    expect(result.editListHeight).toBeGreaterThan(32)
    await expect(page.getByRole('button',{name:'Volver a la carta'})).toBeInViewport({ratio:1})
    await expect(page.getByRole('button',{name:'Pedir ahora'})).toBeInViewport({ratio:1})
  }

  await page.goto('/#gol')
  for(const viewport of viewports){
    await page.setViewportSize(viewport)
    await assertFits()
  }

  await page.getByRole('button',{name:'Volver a la carta'}).click()
  await page.getByRole('button',{name:'Champiñón',exact:true}).click()
  for(let i=0;i<5;i++)await page.getByRole('button',{name:'Duplicar pizza activa'}).click()
  await page.getByRole('button',{name:/Continuar pedido/}).click()
  await expect(page.locator('.ticket__item')).toHaveCount(6)
  for(const viewport of viewports){
    await page.setViewportSize(viewport)
    await assertFits()
  }
  const list=page.locator('.ticket__items')
  expect(await list.evaluate(el=>el.scrollHeight>el.clientHeight)).toBe(true)
  await page.getByRole('button',{name:'Editar pizza 6'}).scrollIntoViewIfNeeded()
  await expect(page.getByRole('button',{name:'Editar pizza 6'})).toBeInViewport()
  await expect(page.getByRole('button',{name:'Pedir ahora'})).toBeInViewport({ratio:1})
  expect(await page.evaluate(()=>scrollY)).toBe(0)
  await page.getByRole('button',{name:'Editar pizza 6'}).click()
  await expect(page.getByRole('group',{name:'Pizzas del pedido'}).getByRole('button',{name:/Pizza 6:/})).toHaveAttribute('aria-pressed','true')
})
