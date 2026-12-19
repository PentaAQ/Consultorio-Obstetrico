---
name: "Consultorio obstétrico — Sistema de diseño"
description: "Sistema de diseño clínico, cálido y humano para la historia clínica obstétrica de consultorio privado."
---

> Implementación: tokens en `src/index.css` (`@theme` de Tailwind v4). Decisiones de interfaz: `.interface-design/system.md`.

## Overview

Consultorio obstétrico es una herramienta interna para una sola obstetra en su práctica privada en Perú. El sistema transmite calma clínica, calidez humana y claridad documental: espacios blancos generosos sobre un fondo arena suave, tarjetas con bordes finos de 1px sin sombras pesadas, acentos ciruela profundos y tablas reales de lectura rápida.

## Colors

La paleta combina un fondo cálido `#F7F4F2` con superficies blancas puras `#FFFFFF`, texto principal carbón `#231F20` y acento ciruela `#8E3B5C` (enlaces y texto activo en `#7A2F4B` sobre `#F3E3EA`). Los estados clínicos usan cuatro pares semánticos de alto contraste (>= 4.5:1): verde para Atendida/Normal, ciruela para En consulta/En curso, ámbar para En espera/Atención y gris cálido para Pendiente/Cerrado.

```yaml
colors:
  primary: "#8E3B5C"
  primary-hover: "#7A2F4B"
  on-primary: "#FFFFFF"
  primary-soft: "#F3E3EA"
  on-primary-soft: "#7A2F4B"
  canvas: "#F7F4F2"
  surface: "#FFFFFF"
  surface-subtle: "#FAF8F7"
  on-surface: "#231F20"
  on-surface-muted: "#6B6266"
  outline: "#E8E1DE"
  outline-strong: "#D4CAC5"
  status-success-bg: "#DCEFEC"
  status-success-text: "#17524F"
  status-plum-bg: "#F3E3EA"
  status-plum-text: "#7A2F4B"
  status-amber-bg: "#FBEBC8"
  status-amber-text: "#7A4F00"
  status-neutral-bg: "#EEE9E7"
  status-neutral-text: "#4F484B"
  status-error-bg: "#F8E1DE"
  status-error-text: "#7A2A1C"
  error: "#A23B2A"
  on-error: "#FFFFFF"
```

## Typography

**Space Grotesk** (600) se utiliza para títulos de pantalla, encabezados de tarjetas y cifras clínicas destacadas (edad gestacional, contadores). **Inter** (400, 500, 600) se utiliza para todo el texto funcional, tablas, formularios y navegación, con cuerpo base de 14px y cabeceras de tabla de 12px semibold sin mayúsculas forzadas.

Icons: inline SVG (trazo de 1.8px, estilo contorno simple, sin emojis)

```yaml
typography:
  display-lg:        { fontFamily: "Space Grotesk", fontSize: 40px, fontWeight: 600, lineHeight: 46px, letterSpacing: -0.5px }
  display-lg-mobile: { fontFamily: "Space Grotesk", fontSize: 32px, fontWeight: 600, lineHeight: 38px, letterSpacing: -0.25px }
  headline-lg:       { fontFamily: "Space Grotesk", fontSize: 32px, fontWeight: 600, lineHeight: 38px, letterSpacing: -0.4px }
  headline-md:       { fontFamily: "Space Grotesk", fontSize: 28px, fontWeight: 600, lineHeight: 34px, letterSpacing: -0.3px }
  headline-sm:       { fontFamily: "Space Grotesk", fontSize: 20px, fontWeight: 600, lineHeight: 26px, letterSpacing: -0.2px }
  title-md:          { fontFamily: "Inter", fontSize: 16px, fontWeight: 600, lineHeight: 22px }
  body-md:           { fontFamily: "Inter", fontSize: 14px, fontWeight: 400, lineHeight: 20px }
  body-md-medium:    { fontFamily: "Inter", fontSize: 14px, fontWeight: 500, lineHeight: 20px }
  body-md-semibold:  { fontFamily: "Inter", fontSize: 14px, fontWeight: 600, lineHeight: 20px }
  label-md:          { fontFamily: "Inter", fontSize: 14px, fontWeight: 600, lineHeight: 20px }
  label-sm:          { fontFamily: "Inter", fontSize: 12px, fontWeight: 600, lineHeight: 16px }
  caption:           { fontFamily: "Inter", fontSize: 12px, fontWeight: 400, lineHeight: 16px }
```

## Layout & Spacing

El área de aplicación usa una barra lateral fija a la izquierda de `264px` en escritorio (colapsable en tablet) y un área principal con `32px` de relleno y ancho máximo de contenido de `1180px` centrado o alineado al flujo principal. Todos los botones y elementos de navegación mantienen una altura mínima de interacción de `44px`.

```yaml
spacing: { xs: 4px, sm: 8px, md: 12px, base: 16px, lg: 20px, xl: 24px, 2xl: 32px, 3xl: 40px }
```

## Elevation & Depth

Diseño plano de bordes finos (`1px solid #E8E1DE`) sobre superficies contrastadas (`#F7F4F2` vs `#FFFFFF`). Sin sombras pesadas; los modales y cajones laterales usan una elevación sutil y un velo neutro suave.

## Shapes

Tarjetas y contenedores principales con radio suave de `14px`, controles e inputs de `10px`, y píldoras de estado completamente redondeadas (`9999px`).

```yaml
rounded: { sm: 6px, DEFAULT: 10px, md: 10px, card: 14px, lg: 14px, xl: 18px, full: 9999px }
```

## Motion & Micro-interaction

Transiciones breves y sobrias en color, opacidad y transformación, respetando `prefers-reduced-motion`. Anillo de foco visible de `2px` en color ciruela `#8E3B5C` para accesibilidad de teclado.

```yaml
motion:
  state-change:  { duration: 120ms, delay: 0ms, timingFunction: ease-out }
  surface-enter: { duration: 220ms, delay: 0ms, timingFunction: "cubic-bezier(0.2, 0, 0, 1)" }
  surface-exit:  { duration: 150ms, delay: 0ms, timingFunction: "cubic-bezier(0.3, 0, 1, 1)" }
```

## Voice & Content Strategy

- **Tono:** Sereno, cercano, profesional y claro en español de Perú (tuteo/trato natural para una sola profesional: "Buenos días", "Escribe lo que observas en este control…").
- **Mayúsculas:** Oración normal (*sentence case*) en encabezados, botones, etiquetas y cabeceras de tabla (nunca todo en mayúsculas).
- **Formato clínico:** Fechas en `DD/MM/YYYY`, semanas gestacionales en `SS+D` (ej. `32+4`), peso con coma decimal (`71,2 kg`), presión arterial `110/70`, FCF en `lpm`.
- **Sin emojis:** Toda la iconografía es de contorno simple con trazo de `1.8px`.

## Components

Las hojas de componentes de referencia (`components/button.html`, `card.html`, `chip.html`, `input-field.html`, `table.html`) no están en este repositorio todavía. Componentes implementados en React: `src/components/ui/Button.tsx`, `src/components/ui/TextField.tsx`, `src/components/BrandMark.tsx`.
