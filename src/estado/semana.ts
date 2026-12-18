import {
  DIAS, INGREDIENTES, MENU_RECETAS, PRINCIPALES, RECETAS, RECETA_INGREDIENTES, SECCIONES_SUPER, SEMANA_BASE, TIEMPOS, recetaPorId,
  type EtiquetaDieta, type Ingrediente, type Receta, type TiempoComida, type Unidad,
} from '../entidades'

/* ---------- Estado ---------- */

/** Comida de un día. `receta: null` = se come fuera. */
export type Comida = {
  receta: string | null
  /** Solo si difiere del número de personas de la semana. */
  porciones?: number
  /** Cocinar doble: compra para dos comidas. */
  doble?: boolean
  /** Viene de una comida doble: no suma a la lista. */
  sobras?: boolean
  cocinado?: boolean
}
export type Comidas = Record<string, Comida>

export type EstadoSemana = {
  personas: number
  /** null = todavía no hay plan. */
  comidas: Comidas | null
  /** Ya planeó antes: ve «Empieza tu semana» en lugar de «Primera vez». */
  recurrente: boolean
  comprados: string[]
  enCasa: string[]
  /** Plan con el que se generó la lista, si el plan cambió después de comprar. */
  comidasDeLista: Comidas | null
  ultimoCambio: { de: string; a: string } | null
  guardadas: string[]
}

export const ESTADO_INICIAL: EstadoSemana = {
  personas: 4, comidas: null, recurrente: false, comprados: [], enCasa: [], comidasDeLista: null, ultimoCambio: null, guardadas: [],
}

const CLAVE = 'proyectoia:semana'

export const cargarSemana = (personas: number): EstadoSemana => {
  const base = { ...ESTADO_INICIAL, personas }
  try {
    const guardado = localStorage.getItem(CLAVE)
    return guardado ? { ...base, ...JSON.parse(guardado) } : base
  } catch {
    return base
  }
}
export const guardarSemana = (e: EstadoSemana) => {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(e))
  } catch {
    /* almacenamiento no disponible: el plan queda solo en memoria */
  }
}

/* ---------- Plan ---------- */

export const clave = (dia: number, tiempo: TiempoComida) => `${dia}-${tiempo}`
export const diaDe = (n: number) => DIAS[n - 1]
export const textoTiempo = (t: TiempoComida) => TIEMPOS.find(x => x.id === t)!.nombre
/** «la comida del sábado» / «el desayuno del sábado». */
export const conArticulo = (t: TiempoComida) => (t === 'desayuno' ? 'el desayuno' : `la ${t}`)

export const comidasDelDia = (comidas: Comidas | null, dia: number) =>
  TIEMPOS.map(t => ({ tiempo: t.id, clave: clave(dia, t.id), comida: comidas?.[clave(dia, t.id)] }))

export const CLAVES = DIAS.flatMap(d => TIEMPOS.map(t => clave(d.n, t.id)))
export const partes = (c: string) => {
  const [dia, tiempo] = c.split('-')
  return { dia: Number(dia), tiempo: tiempo as TiempoComida }
}

const plural = (n: number, uno: string, varios = `${uno}s`) => `${n} ${n === 1 ? uno : varios}`
export { plural }

export const resumenPlan = (comidas: Comidas | null) => {
  const puestas = Object.values(comidas ?? {})
  const enCasa = puestas.filter(c => c.receta).length
  const fuera = puestas.length - enCasa
  const faltan = CLAVES.filter(c => !comidas?.[c])
  return { enCasa, fuera, planeadas: puestas.length, total: CLAVES.length, faltan, cocinadas: puestas.filter(c => c.cocinado).length }
}

export const resumenDia = (comidas: Comidas | null, dia: number) => {
  const del = comidasDelDia(comidas, dia)
  const casa = del.filter(c => c.comida?.receta).length
  const fuera = del.filter(c => c.comida && !c.comida.receta).length
  const faltan = del.filter(c => !c.comida)
  return {
    casa, fuera, faltan,
    cuenta: fuera ? `${casa} + ${fuera} fuera` : plural(casa, 'comida'),
    estado: faltan.length === 3 ? 'Sin planear' : faltan.length === 0 ? 'Completo' : faltan.length === 1 ? `Falta ${faltan[0].tiempo}` : `Faltan ${faltan.length}`,
  }
}

/** Primer hueco del día: la comida va primero, como en el diseño. */
export const primerHueco = (comidas: Comidas | null, dia: number): TiempoComida =>
  (['comida', 'desayuno', 'cena'] as TiempoComida[]).find(t => !comidas?.[clave(dia, t)]) ?? 'comida'

/** Primer día con huecos; antes los días sin ninguna comida. */
export const diaPorPlanear = (comidas: Comidas | null) =>
  (DIAS.find(d => resumenDia(comidas, d.n).faltan.length === 3) ?? DIAS.find(d => resumenDia(comidas, d.n).faltan.length > 0) ?? DIAS[0]).n

export const huecoParaReceta = (comidas: Comidas | null) => {
  const dia = diaPorPlanear(comidas)
  const tiempo = primerHueco(comidas, dia)
  return { dia, tiempo, libre: !comidas?.[clave(dia, tiempo)] }
}

const desdeRecetas = (mapa: Record<string, string>): Comidas => Object.fromEntries(Object.entries(mapa).map(([k, receta]) => [k, { receta }]))

/** Menú prearmado: sus platillos de lunes a viernes y domingo; desayunos y cenas de la semana base. El sábado queda libre. */
export const comidasDeMenu = (menuId: string): Comidas => {
  const platillos = MENU_RECETAS.filter(m => m.menu_id === menuId).sort((a, b) => a.dia - b.dia).map(m => m.receta_id)
  const destinos = ['1-comida', '2-comida', '3-comida', '4-comida', '5-comida', '5-cena', '7-comida']
  const mapa: Record<string, string> = { ...SEMANA_BASE, '5-cena': 'sopa-de-tortilla' }
  destinos.forEach((d, i) => { if (platillos[i]) mapa[d] = platillos[i] })
  return desdeRecetas(mapa)
}
export const comidasBase = () => desdeRecetas(SEMANA_BASE)

/** Completa los huecos con la semana base sin tocar lo que ya se eligió. */
export const completarSemana = (comidas: Comidas | null): Comidas => ({ ...comidasBase(), ...comidas })

/* ---------- Lista del súper ---------- */

export type Articulo = { ingrediente: Ingrediente; cantidad: number; origen: string[] }

export const ingredientesDe = (recetaId: string) =>
  RECETA_INGREDIENTES.filter(ri => ri.receta_id === recetaId).map(ri => ({ ...ri, ingrediente: INGREDIENTES.find(i => i.id === ri.ingrediente_id)! }))

/** Suma los ingredientes del plan: cada uno aparece una sola vez (S1-02-03). */
export const calcularLista = (comidas: Comidas | null, personas: number): Articulo[] => {
  const mapa = new Map<string, Articulo>()
  for (const c of CLAVES) {
    const comida = comidas?.[c]
    if (!comida?.receta || comida.sobras) continue
    const receta = recetaPorId(comida.receta)
    if (!receta) continue
    const factor = ((comida.porciones ?? personas) / receta.porciones_base) * (comida.doble ? 2 : 1)
    for (const ri of ingredientesDe(receta.id)) {
      const a = mapa.get(ri.ingrediente_id) ?? { ingrediente: ri.ingrediente, cantidad: 0, origen: [] }
      a.cantidad += ri.cantidad * factor
      if (!a.origen.includes(receta.nombre)) a.origen.push(receta.nombre)
      mapa.set(ri.ingrediente_id, a)
    }
  }
  return INGREDIENTES.filter(i => mapa.has(i.id)).map(i => mapa.get(i.id)!)
}

export const porSeccion = (articulos: Articulo[]) =>
  SECCIONES_SUPER.map(s => ({ seccion: s, articulos: articulos.filter(a => a.ingrediente.seccion_id === s.id) })).filter(s => s.articulos.length)

const NOMBRE_UNIDAD: Record<Exclude<Unidad, 'g' | 'ml'>, string> = { pieza: 'pieza', manojo: 'manojo', paquete: 'paquete', lata: 'lata', bolsa: 'bolsa' }
const sinCeros = (n: number) => String(Math.round(n * 10) / 10)

/** Cantidad para comprar: los gramos pasan a kilos y las piezas se redondean hacia arriba. */
export const formatoCompra = (cantidad: number, unidad: Unidad) => {
  if (unidad === 'g') return cantidad >= 1000 ? `${sinCeros(cantidad / 1000)} kg` : `${Math.ceil(cantidad / 10) * 10} g`
  if (unidad === 'ml') return cantidad >= 1000 ? `${sinCeros(cantidad / 1000)} ${cantidad === 1000 ? 'litro' : 'litros'}` : `${Math.ceil(cantidad / 10) * 10} ml`
  return plural(Math.ceil(cantidad - 1e-9), NOMBRE_UNIDAD[unidad])
}

/** Cantidad para cocinar: admite cuartos y medios. */
export const formatoReceta = (cantidad: number, unidad: Unidad) => {
  if (unidad === 'g' || unidad === 'ml') return formatoCompra(cantidad, unidad)
  const cuartos = Math.max(1, Math.round(cantidad * 4))
  const entero = Math.floor(cuartos / 4)
  const fraccion = ['', '¼', '½', '¾'][cuartos % 4]
  const nombre = NOMBRE_UNIDAD[unidad]
  return `${entero || ''}${fraccion} ${cuartos > 4 ? `${nombre}s` : nombre}`
}

const FEMENINOS = new Set(['cebolla', 'calabacita', 'lechuga', 'zanahoria', 'papa', 'flor-calabaza', 'pechuga', 'maciza', 'carne-molida', 'crema', 'leche', 'avena', 'lenteja'])
const PLURALES_F = new Set(['tortillas', 'tostadas'])
const PLURALES_M = new Set(['frijoles', 'tamales'])
/** «Ya la tienes», «Ya los tienes»… según el ingrediente. */
export const yaLoTienes = (id: string) => `Ya ${FEMENINOS.has(id) ? 'la' : PLURALES_F.has(id) ? 'las' : PLURALES_M.has(id) ? 'los' : 'lo'} tienes`

/** Qué cambia en la lista si se agrega la receta. */
export const impactoEnLista = (recetaId: string, porciones: number, lista: Articulo[], doble = false) => {
  const receta = recetaPorId(recetaId)!
  const factor = (porciones / receta.porciones_base) * (doble ? 2 : 1)
  const enLista: { texto: string; dato: string }[] = []
  const nuevos: { texto: string; dato: string }[] = []
  for (const ri of ingredientesDe(recetaId)) {
    const suma = ri.cantidad * factor
    const actual = lista.find(a => a.ingrediente.id === ri.ingrediente_id)
    if (!actual) {
      nuevos.push({ texto: ri.ingrediente.nombre, dato: formatoCompra(suma, ri.unidad) })
      continue
    }
    const igual = formatoCompra(actual.cantidad, ri.unidad) === formatoCompra(actual.cantidad + suma, ri.unidad)
    enLista.push({ texto: ri.ingrediente.nombre, dato: igual ? yaLoTienes(ri.ingrediente_id).toLowerCase() : `+ ${formatoReceta(suma, ri.unidad)}` })
  }
  return { enLista, nuevos }
}

/* ---------- Recetas: filtros y preferencias ---------- */

export type Filtro = 'lista' | 'rapida' | 'facil' | 'vegetariana' | 'sin_gluten'
export const FILTROS: { id: Filtro; texto: string }[] = [
  { id: 'lista', texto: 'Usa lo de tu lista' },
  { id: 'rapida', texto: 'Menos de 30 min' },
  { id: 'facil', texto: 'Fácil' },
  { id: 'vegetariana', texto: 'Vegetariana' },
  { id: 'sin_gluten', texto: 'Sin gluten' },
]
export const TEXTO_DIETA: Record<EtiquetaDieta, string> = { vegetariana: 'Vegetariana', vegana: 'Vegana', sin_gluten: 'Sin gluten', sin_lacteos: 'Sin lácteos' }
export const TEXTO_DIFICULTAD: Record<Receta['dificultad'], string> = { facil: 'Fácil', media: 'Media', dificil: 'Difícil' }

export const normalizar = (t: string) => t.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim()

const cumple = (r: Receta, f: Filtro, lista: Articulo[]) => {
  if (f === 'lista') return ingredientesDe(r.id).every(ri => lista.some(a => a.ingrediente.id === ri.ingrediente_id))
  if (f === 'rapida') return r.tiempo_total_min < 30
  if (f === 'facil') return r.dificultad === 'facil'
  return r.etiquetas_dieta.includes(f)
}

export const buscarRecetas = (recetas: Receta[], texto: string, filtros: Filtro[], lista: Articulo[]) => {
  const q = normalizar(texto)
  return recetas.filter(
    r =>
      filtros.every(f => cumple(r, f, lista)) &&
      (!q || normalizar([r.nombre, PRINCIPALES[r.id], ...ingredientesDe(r.id).map(i => i.ingrediente.nombre)].join(' ')).includes(q)),
  )
}

type Preferencias = { evita: string[]; dieta: string; noGusta: string }

/** ENT.01 · Notas: cómo se cruzan el perfil y las recetas. */
export const recetaApta = (r: Receta, p: Preferencias) => {
  const et = r.etiquetas_dieta
  if (p.dieta === 'vegana' && !et.includes('vegana')) return false
  if (p.dieta === 'vegetariana' && !et.includes('vegetariana') && !et.includes('vegana')) return false
  const evita = p.evita.map(normalizar)
  if (evita.includes('gluten') && !et.includes('sin_gluten')) return false
  if (evita.includes('lacteos') && !et.includes('sin_lacteos')) return false
  const suyos = ingredientesDe(r.id).map(i => i.ingrediente)
  if (suyos.some(i => i.alergenos.some(a => evita.includes(a)))) return false
  const texto = normalizar([r.nombre, PRINCIPALES[r.id], ...suyos.map(i => i.nombre)].join(' '))
  return !p.noGusta.split(',').map(normalizar).filter(Boolean).some(x => texto.includes(x))
}
export const recetasAptas = (p: Preferencias) => RECETAS.filter(r => recetaApta(r, p))
