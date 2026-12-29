# Maracaná Pizza Bar

Experiencia interactiva de carta y configuración de pizzas inspirada en un futbolín. Prototipo visual: sabores, marca, horarios y pedidos pendientes de validar.

## Desarrollo
- Node.js 22.12+ (recomendado: Node 24 LTS)
- `npm ci`
- `npm run dev`
- `npm run build` (comprobación de tipos y compilación)

Rama de desarrollo: `develop`. Vue 3, Vite y TypeScript. Tipografías locales con licencia OFL; recursos visuales originales generados a partir de las referencias aprobadas.

## Fases de desarrollo visual
- v0.1.0: base Vue/TypeScript, identidad cromática y hero táctico.
- v0.2.0: carta interactiva con jugadores de futbolín y selección de pizzas.
- v0.3.0: alineación entera/mitad y mitad, extras por mitad y arrastre.
- v0.4.0: celebración animada de gol y resumen dinámico de la jugada.
- v0.5.0: refinamientos responsive, accesibilidad y comprobaciones; extras sin cantidades y carrusel móvil.

- v0.6.0: carta y configurador unificados en `#carta`, pedido de varias pizzas con pestañas, tamaños S/M/L, duplicado, eliminación y resumen por pizza. El enlace anterior `#alineacion` redirige a la carta.

- Storytelling (rama `feature/continuous-foosball-scroll`): vuelta al hero fotográfico original, retroceso y enderezado de cámara anclado a su pizza, revelación del futbolín con jugadores reales y traslado de la pizza al visor de la carta sin modificar su composición. El movimiento es reversible y el acceso directo a la carta sigue funcionando. Al continuar el pedido, la pizza activa viaja sobre una pala hasta la caja de Maracaná, la pala se retira, la tapa se cierra y aparece el resumen real del pedido. Se puede omitir la secuencia y se respeta la preferencia de movimiento reducido. La caja se renderiza con CSS 3D, sin dependencias externas.

## Pruebas
- `npm test`: reglas del configurador (Vitest).
- `npx playwright install chromium`: instalar navegador para pruebas locales, una sola vez.
- `npm run test:e2e`: recorrido desktop y móvil, selección, personalización, arrastre, resumen y diálogo de pedido.

Para ver la web desde otro dispositivo de la misma red: `npm run dev -- --host 0.0.0.0`.

### Pendiente de contenido real
Los cuatro sabores y siete extras son datos de demostración en `src/features/pizza/catalog.ts`. El logo es tipográfico provisional. El botón de pedido muestra un diálogo de demostración: no se realizan ventas ni se procesan datos personales. No se han integrado redes sociales ni información del local.

