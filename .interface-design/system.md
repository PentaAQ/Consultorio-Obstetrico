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
- **Barra superior del panel**: 64px, blanca, borde inferior 1px; marca a la izquierda, usuaria + “Cerrar sesión” a la derecha. La barra lateral de 264px entra cuando existan módulos.
- **Tarjeta**: radio 14, `border-outline bg-surface`.

## Movimiento
120ms ease-out en cambios de estado; entrada de superficies 220ms `cubic-bezier(0.2,0,0,1)` (`animate-surface-enter`); `prefers-reduced-motion` respetado globalmente.
