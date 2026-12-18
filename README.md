# ProyectoIA · Planea, compra y cocina

Sitio web (SPA estática) del archivo de Figma **Proyecto**. Parte de los componentes generados en Figma Make (`NavegacionPrincipal`, `PaginaPerfil`) y de las entidades del JTBD-01 (ENT.01).

El mismo código está importado en Figma Make: https://www.figma.com/make/Ej5b3QI0gmqN8TN1m7v3on

## Stack

- React 19 + TypeScript + Vite
- CSS plano con los tokens del archivo Figma (`src/estilos/tokens.css`)
- Rutas por hash (`#/plan-semanal`), compatibles con GitHub Pages
- Sin backend por ahora: datos de ejemplo en `src/entidades/datos.ts` y semana y perfil en `localStorage`

## Estructura

```
src/
  componentes/   Piezas compartidas: navegación, tarjetas, panel, días de la semana, avisos, filtros…
  paginas/       Una por pantalla; cada una cubre escritorio y móvil
  entidades/     tipos.ts (ENT.01) · datos.ts (datos de ejemplo)
  estado/        semana.ts (plan, lista del súper, filtros) · pdf.ts (lista en PDF)
  estilos/       tokens.css · app.css · boton.css
  assets/        iconos SVG exportados de Figma
```

## Rutas

| Ruta | Pantallas de Figma (escritorio / móvil) |
| --- | --- |
| `#/plan-semanal` | 00 / 12a la primera vez · 01 / 12 si ya planeó antes · el plan si hay uno |
| `#/plan-semanal/empezar` | 01 / 12 · Empezar la semana |
| `#/plan-semanal/menu/:id` | 01b · Vista previa de menú |
| `#/plan-semanal/planear` | 02, 02b, 02c, 02v, 02v2 / 13, 13b, 13c, 13v, 13v2 · según cuánto falte |
| `#/plan-semanal/elegir/:dia/:tiempo` | 03, 03v / 14, 14v · Elegir platillo |
| `#/plan-semanal/cambiar/:dia/:tiempo` | 07 / 16 · Cambiar platillo |
| `#/plan-semanal/cierre` | 10b / 11b · Cierre de semana |
| `#/lista-super` | 04, 04d, 05, 06 / 08, 08d, 17, 15 · Lista del súper |
| `#/lista-super/pdf` | 09 · PDF descargado |
| `#/inicio` | 10 / 11 · Hoy |
| `#/inicio/receta/:comida` · `#/recetas/:id` | 18 / 19 · Receta |
| `#/recetas` | 20, 20b / 21, 21b · Recetas |
| `#/colecciones` | 22, 22v / 23, 23v · Colecciones |
| `#/perfil` | 24 / 25 · Mi perfil |
| `#/acerca-de`, `#/contacto` | En construcción |

La semana es de ejemplo (7 al 13 de diciembre, hoy = miércoles 9). La lista del súper se calcula a partir del plan, así que sus cifras pueden diferir de las de Figma.

## Scripts

```bash
npm install
npm run dev      # desarrollo
npm run build    # build de producción en dist/
```

Cada push a `main` se despliega en GitHub Pages (`.github/workflows/deploy.yml`).
