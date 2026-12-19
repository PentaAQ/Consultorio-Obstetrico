# Consultorio obstétrico — decisiones de interfaz

Fuente completa del sistema (paleta, tipografía, voz): `docs/design-system.md`.
Tokens implementados en `src/index.css` (`@theme` de Tailwind v4: cada token = utilidad + variable CSS).

## Dirección
Calma clínica y calidez humana para una sola obstetra en consulta privada (Perú). Fondo arena `canvas`,
superficies blancas, un solo acento ciruela (`primary`) usado con moderación: acción principal, enlaces,
foco, estado activo. Español de Perú, tuteo, oraciones en minúscula inicial (sentence case), sin emojis.

## Profundidad y espaciado
- Solo bordes de 1px (`outline` / `outline-strong` en controles). Sin sombras; sin velos salvo sobre fotos.
- Base de 4px. Densidad media: tarjetas 24px, contenido principal 32px, ancho máximo 1180px (+ padding).
- Interacción mínima 44px (`min-h-11`); inputs y botón principal del login 48px (`min-h-12`).

## Jerarquía
- Space Grotesk 600 (`font-display`) solo para títulos y cifras clínicas destacadas; Inter para todo lo demás.
- Escala: caption 12 · body 14 · title 16 · headline-sm 20 · headline-md 28 · headline-lg 32 · display 40.
- Etiquetas de campo: 12px semibold `on-surface`. Ceja (eyebrow) sobre títulos: 12px semibold `primary-hover`.

## Patrones de componentes
- **Button primario**: 44px alto (48 en formularios de acceso) · px 16 · radio 10 · 14px/600 · `bg-primary` → hover `primary-hover` · active scale .98 · spinner en carga.
- **Button secundario**: igual, `border-outline-strong bg-surface`, hover borde y texto ciruela.
- **TextField**: etiqueta arriba, contenedor 48px radio 10, icono 18px a la izquierda (se vuelve ciruela con foco), foco = borde `primary` + anillo 3px `primary-soft`; error = borde `error`.
- **Alerta en línea**: radio 10, `status-*-bg` + texto `status-*-text`, icono 18px.
- **BrandMark**: cuadro 44px radio 10 blanco con corazón ciruela + “Consultorio obstétrico” en Space Grotesk 16/600.
- **Sidebar** (`components/Sidebar.tsx`, ≥1024px): 264px fija (sticky, alto de pantalla), `bg-surface` + borde derecho 1px, padding 16/24. Marca: cuadro 40px `primary-soft` + nombre en Space Grotesk 16/600 (puede ocupar 2 líneas) + “Panel de la obstetra”. Ítems 44px · px 12 · gap 12 · icono 20px; activo `primary-soft`/`on-primary-soft` 600; reposo `on-surface-muted` 500, hover `surface-subtle`. Pie: iniciales 36px `primary-soft`, “Obstetra”, correo truncado y “Cerrar sesión” (hover en par de error).
- **MobileHeader** (<1024px): barra blanca 64px con marca y botón de salir 44px con borde; debajo, el menú como fila horizontal desplazable con los mismos ítems.
- **Saltar al contenido**: primer elemento enfocable de toda página interna.
- **Tarjeta** (`ui/Card.tsx`): radio 14, `border-outline bg-surface`; cabecera con título Space Grotesk 20 y meta en caption muted.
- **Indicador (StatTile)**: tarjeta p-20, etiqueta 14 muted, cifra Space Grotesk 32 tabular, línea de detalle caption (altura reservada). Ámbar (`status-amber-*`) solo cuando el dato exige atención (p. ej. ≥37 semanas > 0).
- **StatusPill**: píldora completa, px 10 · py 4 · caption 600 + punto 6px; pares semánticos (atendida verde, en consulta ciruela con punto pulsante, en espera ámbar, pendiente gris).
- **Tabla**: cabecera `surface-subtle` caption 600 muted; filas py 14, divisores `outline`, hover `surface-subtle`, primera/última columna con 24px de margen. Fila “en foco” (cita en consulta o la siguiente): barra ciruela de 2px a la izquierda + hora en 600. Filas atendidas en tono muted. En <768px la tabla pasa a lista apilada.
- **GestationalAge** (firma del producto): “SS+D” 14/500 tabular + regla de 40 semanas (56×4px, `outline`, relleno `primary/70`, cortes blancos en 14 y 28 semanas). A término (≥37+0): cifra y relleno en ámbar. Texto accesible “32 semanas y 4 días”.
- **Aviso de revisión**: a término = bloque `status-amber-bg` radio 10 p-12; recordatorio/examen = `surface-subtle` + borde + icono 16px. Máximo 4 visibles con “Ver N más”.
- **Estados**: skeletons con la forma del contenido (`status-neutral-bg` pulsante), vacío con icono en círculo 40px, error con “Reintentar” secundario.
- **Buscador** (Combobox Headless UI): 44px, máx. 448px, debounce 250ms; desplegable radio 14 con sombra suave (única elevación permitida: capas flotantes); resultados de una búsqueda anterior se atenúan y bloquean hasta que llega la nueva.

## Distribución de la agenda
- ≥1280px: 3 columnas (agenda 2/3, revisión y partos 1/3); indicadores en 4 columnas.
- 768–1279px: agenda a todo el ancho; revisión y partos lado a lado debajo; indicadores 2×2.
- <768px: todo apilado; agenda como lista.

## Movimiento
120ms ease-out en cambios de estado; entrada de superficies 220ms `cubic-bezier(0.2,0,0,1)` (`animate-surface-enter`); `prefers-reduced-motion` respetado globalmente. Bloques de una página entran escalonados cada 40ms. Ojo: la animación crea un contexto de apilamiento; todo lo que despliega capas (buscador) lleva `relative z-20`.
