import type { MenuPrearmado, MenuReceta, Receta } from './tipos'

/** Menús prearmados de ejemplo. Se sustituirán por la API. */
export const MENUS_PREARMADOS: MenuPrearmado[] = [
  { id: 'semana-rapida', nombre: 'Semana rápida', tipo: 'rapida', num_platillos: 7, tiempo_promedio_min: 25, ingredientes_compartidos: true },
  { id: 'semana-economica', nombre: 'Semana económica', tipo: 'economica', num_platillos: 7, tiempo_promedio_min: 35, ingredientes_compartidos: true },
  { id: 'vegetariana', nombre: 'Vegetariana', tipo: 'vegetariana', num_platillos: 5, tiempo_promedio_min: 30, ingredientes_compartidos: false },
  { id: 'temporada-invierno', nombre: 'Temporada de invierno', tipo: 'temporada', num_platillos: 6, tiempo_promedio_min: 40, ingredientes_compartidos: false },
]

const receta = (slug: string, nombre: string, categoria_id: string, tiempo_total_min: number, etiquetas_dieta: Receta['etiquetas_dieta'] = []): Receta => ({
  id: slug, slug, nombre, categoria_id, tiempo_total_min, dificultad: 'facil', etiquetas_dieta, porciones_base: 4, costo_estimado: 0,
})

/** Recetas de ejemplo usadas por los menús. */
export const RECETAS: Receta[] = [
  receta('tinga-de-pollo', 'Tinga de pollo', 'guisados', 30),
  receta('molletes', 'Molletes', 'desayunos', 15, ['vegetariana']),
  receta('tacos-de-pollo', 'Tacos de pollo', 'guisados', 20),
  receta('enfrijoladas', 'Enfrijoladas', 'guisados', 25, ['vegetariana']),
  receta('sopa-de-tortilla', 'Sopa de tortilla', 'sopas', 30, ['vegetariana']),
  receta('quesadillas-de-flor', 'Quesadillas de flor de calabaza', 'antojitos', 20, ['vegetariana']),
  receta('pollo-con-verduras', 'Pollo con verduras', 'guisados', 25),
  receta('arroz-con-frijoles', 'Arroz con frijoles', 'guisados', 35, ['vegana', 'vegetariana', 'sin_gluten', 'sin_lacteos']),
  receta('picadillo', 'Picadillo', 'guisados', 35, ['sin_gluten']),
  receta('lentejas', 'Sopa de lentejas', 'sopas', 40, ['vegana', 'vegetariana', 'sin_lacteos']),
  receta('huevos-a-la-mexicana', 'Huevos a la mexicana', 'desayunos', 15, ['vegetariana', 'sin_gluten']),
  receta('calabacitas', 'Calabacitas a la mexicana', 'guisados', 25, ['vegetariana', 'sin_gluten']),
  receta('chilaquiles-verdes', 'Chilaquiles verdes', 'desayunos', 25, ['vegetariana']),
  receta('ensalada-de-nopales', 'Ensalada de nopales', 'ensaladas', 15, ['vegana', 'vegetariana', 'sin_gluten', 'sin_lacteos']),
  receta('pozole', 'Pozole rojo', 'sopas', 60),
  receta('caldo-de-res', 'Caldo de res', 'sopas', 50, ['sin_gluten', 'sin_lacteos']),
  receta('champurrado', 'Tamales con champurrado', 'antojitos', 45),
  receta('crema-de-elote', 'Crema de elote', 'sopas', 30, ['vegetariana']),
]

const menu = (menu_id: string, slugs: string[]): MenuReceta[] => slugs.map((receta_id, i) => ({ menu_id, receta_id, dia: i + 1 }))

/** Tabla intermedia MenuReceta (ENT.01 · Notas): receta por día del menú. */
export const MENU_RECETAS: MenuReceta[] = [
  ...menu('semana-rapida', ['tinga-de-pollo', 'molletes', 'tacos-de-pollo', 'enfrijoladas', 'sopa-de-tortilla', 'quesadillas-de-flor', 'pollo-con-verduras']),
  ...menu('semana-economica', ['arroz-con-frijoles', 'picadillo', 'enfrijoladas', 'lentejas', 'huevos-a-la-mexicana', 'calabacitas', 'chilaquiles-verdes']),
  ...menu('vegetariana', ['calabacitas', 'enfrijoladas', 'ensalada-de-nopales', 'lentejas', 'quesadillas-de-flor']),
  ...menu('temporada-invierno', ['pozole', 'caldo-de-res', 'champurrado', 'crema-de-elote', 'lentejas', 'sopa-de-tortilla']),
]

/** Texto editorial del panel (no forma parte de ENT.01): por qué conviene el menú. */
export const NOTAS_MENU: Record<string, string> = {
  'semana-rapida': 'Comparten pollo, frijol y tortilla: compras menos.',
  'semana-economica': 'Rinden con frijol, arroz y huevo: gastas menos.',
  vegetariana: 'Sin carne, con calabacita, nopal y lenteja de temporada.',
  'temporada-invierno': 'Caldos y sopas calientes para los días fríos.',
}

/** Recetas de un menú, ordenadas por día. */
export const recetasDelMenu = (menuId: string) =>
  MENU_RECETAS.filter(mr => mr.menu_id === menuId)
    .sort((a, b) => a.dia - b.dia)
    .map(mr => ({ dia: mr.dia, receta: RECETAS.find(r => r.id === mr.receta_id)! }))
