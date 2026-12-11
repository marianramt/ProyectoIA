import type { MenuPrearmado } from './tipos'

/** Menús prearmados de ejemplo (pantalla «00 · Primera vez»). Se sustituirán por la API. */
export const MENUS_PREARMADOS: MenuPrearmado[] = [
  { id: 'semana-rapida', nombre: 'Semana rápida', tipo: 'rapida', num_platillos: 7, tiempo_promedio_min: 25, ingredientes_compartidos: true },
  { id: 'semana-economica', nombre: 'Semana económica', tipo: 'economica', num_platillos: 7, tiempo_promedio_min: 35, ingredientes_compartidos: true },
  { id: 'vegetariana', nombre: 'Vegetariana', tipo: 'vegetariana', num_platillos: 5, tiempo_promedio_min: 30, ingredientes_compartidos: false },
  { id: 'temporada-invierno', nombre: 'Temporada de invierno', tipo: 'temporada', num_platillos: 6, tiempo_promedio_min: 40, ingredientes_compartidos: false },
]
