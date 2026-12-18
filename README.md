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
| `#/plan-semanal` | Tu semana si ya hay plan; si no, el paso 1 |
| `#/plan-semanal/empezar` | Paso 1 · Tu casa (personas y comidas) |
| `#/plan-semanal/menu` | Paso 2 · Tu menú |
| `#/plan-semanal/revisar` | Paso 3 · Revisa |
| `#/plan-semanal/elegir/:dia/:tiempo` | Elegir o cambiar un platillo (`/seguir` = platillo por platillo) |
| `#/lista-super` | 04, 04d, 05, 06 / 08, 08d, 17, 15 · Lista del súper |
| `#/lista-super/pdf` | 09 · PDF descargado |
| `#/inicio` | 10 / 11 · Hoy |
| `#/inicio/receta/:comida` · `#/recetas/:id` | 18 / 19 · Receta |
| `#/recetas` | 20, 20b / 21, 21b · Recetas |
| `#/colecciones` | 22, 22v / 23, 23v · Colecciones |
| `#/perfil` | 24 / 25 · Mi perfil |
| `#/acerca-de`, `#/contacto` | En construcción |

Las semanas usan la fecha real: de la semana en curso solo se planean los días que faltan y, desde el viernes, se propone la próxima. La lista del súper se calcula a partir del plan, así que sus cifras pueden diferir de las de Figma.

## Scripts

```bash
npm install
npm run dev      # desarrollo
npm run build    # build de producción en dist/
```

Cada push a `main` se despliega en GitHub Pages (`.github/workflows/deploy.yml`).
