/**
 * Entidades del JTBD-01 (Obsidian: ENT.01 · Entidades básicas, ENT.02 · Mapa de relaciones).
 * Los nombres de campo siguen la definición (snake_case) para mapear 1:1 con la futura API.
 */

export type Id = string
/** Fecha ISO 8601 (AAAA-MM-DD o con hora). */
export type FechaISO = string

/* ---------- Vocabularios cerrados ---------- */

/** Dieta que sigue la usuaria. */
export type Dieta = 'sin-restriccion' | 'vegetariana' | 'vegana'
/** Etiquetas de dieta de una receta (lista cerrada; «Saludable» no es dieta). */
export type EtiquetaDieta = 'vegetariana' | 'vegana' | 'sin_gluten' | 'sin_lacteos'
/** Alimentos que se pueden evitar en casa. */
export type Alergeno = 'gluten' | 'lacteos' | 'huevo' | 'nueces' | 'mariscos'
export type Dificultad = 'facil' | 'media' | 'dificil'
export type TiempoComida = 'desayuno' | 'comida' | 'cena'
/** `g` y `ml` se suman; el resto son presentaciones del súper y se redondean hacia arriba. */
export type Unidad = 'g' | 'ml' | 'pieza' | 'manojo' | 'paquete' | 'lata' | 'bolsa' | 'envase' | 'al_gusto'

/* ---------- Entidades ---------- */

export type Usuaria = {
  id: Id
  nombre: string
  usuario: string
  correo: string
  personas_por_defecto: number
  dieta: Dieta
  alimentos_evitados: Alergeno[]
  no_le_gusta: string
  fecha_registro: FechaISO
}

export type Categoria = {
  id: Id
  nombre: string
  slug: string
}

export type Receta = {
  id: Id
  slug: string
  nombre: string
  categoria_id: Id
  /** Derivado: suma de `PasoReceta.duracion_min`. */
  tiempo_total_min: number
  dificultad: Dificultad
  etiquetas_dieta: EtiquetaDieta[]
  porciones_base: number
  costo_estimado: number
  imagen_url?: string
}

export type SeccionSuper = {
  id: Id
  nombre: string
  orden: number
  /** Reemplaza la cuenta de artículos: lo que casi siempre hay en casa no suma a la compra. */
  nota?: string
}

export type Ingrediente = {
  id: Id
  nombre: string
  seccion_id: Id
  unidad_base: Unidad
  alergenos: Alergeno[]
  /** Contenido de cada paquete, lata, bolsa o envase, como se vende en el súper. */
  contenido?: { cantidad: number; unidad: 'g' | 'ml' }
}

export type RecetaIngrediente = {
  receta_id: Id
  ingrediente_id: Id
  cantidad: number
  unidad: Unidad
  /** Ingrediente principal (máx. 3 en la tarjeta, criterio S1-03-01). */
  es_principal: boolean
}

export type PasoReceta = {
  receta_id: Id
  orden: number
  titulo: string
  descripcion: string
  tipo: 'preparacion' | 'coccion' | 'reposo'
  duracion_min: number
  escala_con_porciones: boolean
}

export type PlanSemanal = {
  id: Id
  usuaria_id: Id
  semana_inicio: FechaISO
  num_personas: number
  /** 4 en el plan con huecos, 7 en el plan completo. */
  num_dias: 4 | 7
  origen: 'manual' | 'menu_prearmado' | 'completado_3_toques' | 'repetido'
  estado: 'borrador' | 'activo' | 'completado' | 'abandonado'
  plan_anterior_id: Id | null
  menu_id: Id | null
}

export type PlatilloPlan = {
  id: Id
  plan_id: Id
  receta_id: Id
  dia: number
  tiempo_comida: TiempoComida
  estado: 'pendiente' | 'cocinado' | 'saltado' | 'cambiado'
  motivo_salto: string | null
  es_sugerido: boolean
  reemplaza_a_id: Id | null
}

export type ListaSuper = {
  id: Id
  plan_id: Id
  generada_en: FechaISO
  estado: 'pendiente' | 'comprada'
  comprada_en: FechaISO | null
}

export type ItemLista = {
  id: Id
  lista_id: Id
  ingrediente_id: Id
  cantidad_total: number
  unidad: Unidad
  comprado: boolean
  recetas_origen: Id[]
}

export type MenuPrearmado = {
  id: Id
  nombre: string
  tipo: 'rapida' | 'economica' | 'vegetariana' | 'temporada'
  num_platillos: number
  tiempo_promedio_min: number
  /** Plan con huecos de ingredientes compartidos. */
  ingredientes_compartidos: boolean
}

export type MenuReceta = {
  menu_id: Id
  receta_id: Id
  dia: number
}

export type Coleccion = {
  id: Id
  nombre: string
  criterio: 'temporada' | 'presupuesto'
  descripcion: string
  vigencia: { desde: FechaISO; hasta: FechaISO }
}

export type ColeccionReceta = {
  coleccion_id: Id
  receta_id: Id
}

export type RecetaGuardada = {
  usuaria_id: Id
  receta_id: Id
  guardada_en: FechaISO
}
