# ProyectoIA · Planea, compra y cocina

Sitio web (SPA estática) del archivo de Figma **Proyecto**. Parte de los componentes generados en Figma Make (`NavegacionPrincipal`, `PaginaPerfil`) y de las entidades del JTBD-01 (ENT.01).

El mismo código está importado en Figma Make: https://www.figma.com/make/FukfjvtD6gT3s8IBQ2zNNB

## Stack

- React 19 + TypeScript + Vite
- CSS plano con los tokens del archivo Figma (`src/estilos/tokens.css`)
- Rutas por hash (`#/plan-semanal`), compatibles con GitHub Pages
- Sin backend por ahora: datos de ejemplo en `src/entidades/datos.ts` y perfil en `localStorage`

## Estructura

```
src/
  componentes/   NavegacionPrincipal · TarjetaContenido · ListaMenus · Breadcrumb · BotonIcono
                 SelectorCantidad · LineaDato · PieDePagina
  paginas/       PaginaPrimeraVez (00) · PaginaVistaPreviaMenu (01b) · PaginaPerfil (24 · Mi perfil)
  entidades/     tipos.ts (ENT.01) · datos.ts (datos de ejemplo)
  estilos/       tokens.css · app.css · boton.css
  assets/        iconos SVG exportados de Figma
```

## Rutas

| Ruta | Pantalla |
| --- | --- |
| `#/plan-semanal` (inicial) | 00 · Primera vez |
| `#/plan-semanal/menu/:id` | 01b · Vista previa de menú |
| `#/perfil` | 24 · Mi perfil |
| resto | En construcción |

## Scripts

```bash
npm install
npm run dev      # desarrollo
npm run build    # build de producción en dist/
```

Cada push a `main` se despliega en GitHub Pages (`.github/workflows/deploy.yml`).
