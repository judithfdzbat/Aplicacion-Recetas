# Recetario • API (TheMealDB)

App de recetas moderna y responsive que usa **TheMealDB** para buscar por **nombre** o **ingrediente**, muestra **detalle** en un modal y permite **guardar favoritos** en `localStorage`. Incluye **modo oscuro**, **skeleton loaders**, botón de **sorpresa** (receta aleatoria) y vista de **favoritos**.

## Funcionalidades
- Buscar por **nombre** o **ingrediente**.
- Ver **detalle** completo: ingredientes, pasos e imagen.
- **Favoritos** ⭐ persistentes en el navegador.
- **Receta aleatoria**.
- **Modo oscuro** y UI pulida.
- **Fallback local** si la API no responde (archivo `data/fallback.json`).

## Tecnologías
- HTML5, CSS3, JavaScript (vanilla).
- API pública: https://www.themealdb.com/api.php

## Uso
1. Abre `index.html` en tu navegador.
2. Escribe un término de búsqueda y elige **Nombre** o **Ingrediente**.
3. Haz clic en **Ver** para abrir el detalle. Guarda en ⭐ tus favoritas.

> Si la API externa falla, el proyecto usará `data/fallback.json` para que puedas ver resultados de ejemplo.

## Personalización
- Cambia el enlace del botón **GitHub** en `script.js` (variable `repoLink`).

