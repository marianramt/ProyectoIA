import {
  DIAS, INGREDIENTES, MENU_RECETAS, PRINCIPALES, RECETAS, RECETA_INGREDIENTES, SECCIONES_SUPER, SEMANA, SEMANA_BASE, TIEMPOS, recetaPorId,
  type EtiquetaDieta, type Ingrediente, type MenuPrearmado, type Receta, type TiempoComida, type Unidad,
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

/** Lo propio de cada semana: su plan y su lista del súper. */
export type DatosSemana = {
  personas: number
  /** Qué comidas del día quiere planear. */
  tiempos: TiempoComida[]
  /** null = todavía no hay plan. */
  comidas: Comidas | null
  comprados: string[]
  enCasa: string[]
  /** Plan con el que se generó la lista, si el plan cambió después de comprar. */
  comidasDeLista: Comidas | null
  ultimoCambio: { de: string; a: string } | null
}

/** La semana que se está viendo, más las otras ya planeadas. */
export type EstadoSemana = DatosSemana & {
  /** 0 = esta semana, 1 = la próxima… */
  n: number
  otras: Record<number, DatosSemana>
  /** Ya planeó antes: puede repetir una semana. */
  recurrente: boolean
  guardadas: string[]
}

export const ESTADO_INICIAL: EstadoSemana = {
  personas: 4, tiempos: TIEMPOS.map(t => t.id), comidas: null, comprados: [], enCasa: [], comidasDeLista: null, ultimoCambio: null, n: 0, otras: {}, recurrente: false, guardadas: [],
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

/* ---------- Semanas ---------- */

/** Cambia de semana sin perder la anterior. Una semana sin platillos no se conserva. */
export const enSemana = (e: EstadoSemana, n: number): EstadoSemana => {
  if (n === e.n) return e
  const { n: previa, otras, recurrente, guardadas, ...datos } = e
  const { [n]: destino, ...resto } = otras
  if (Object.keys(datos.comidas ?? {}).length) resto[previa] = datos
  const nueva: DatosSemana = { personas: e.personas, tiempos: e.tiempos, comidas: null, comprados: [], enCasa: [], comidasDeLista: null, ultimoCambio: null }
  return { ...(destino ?? nueva), n, otras: resto, recurrente, guardadas }
}

const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']
const MESES_LARGOS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']
const fechaDe = (dia: number, n: number) => new Date(SEMANA.lunes[0], SEMANA.lunes[1], SEMANA.lunes[2] + n * 7 + dia - 1)

/** Textos de una semana: «14 al 20 dic», «28 dic al 3 ene». */
export const textosSemana = (n: number) => {
  const a = fechaDe(1, n)
  const b = fechaDe(7, n)
  const rango = (meses: string[], de = '') => `${a.getDate()}${a.getMonth() === b.getMonth() ? '' : `${de} ${meses[a.getMonth()]}`} al ${b.getDate()}${de} ${meses[b.getMonth()]}`
  const fechas = rango(MESES)
  return {
    titulo: n === 0 ? 'Esta semana' : n === 1 ? 'Próxima semana' : `En ${n} semanas`,
    fechas,
    texto: `Semana del ${fechas}`,
    textoLargo: `Semana del ${rango(MESES_LARGOS, ' de')}`,
    archivo: `Lista del súper – semana del ${a.getDate()} ${MESES[a.getMonth()]}.pdf`,
  }
}

export type SemanaResumida = ReturnType<typeof textosSemana> & { n: number; comidas: number; articulos: number }

/** Las semanas con plan, la actual y la que se está viendo. */
export const semanasDe = (e: EstadoSemana): SemanaResumida[] =>
  [...new Set([0, e.n, ...Object.keys(e.otras).map(Number)])]
    .sort((a, b) => a - b)
    .map(n => {
      const d: DatosSemana | undefined = n === e.n ? e : e.otras[n]
      const plan = d?.comidasDeLista ?? d?.comidas ?? null
      return { n, ...textosSemana(n), comidas: Object.keys(d?.comidas ?? {}).length, articulos: d ? calcularLista(plan, d.personas).length : 0 }
    })

/* ---------- Plan ---------- */

export const clave = (dia: number, tiempo: TiempoComida) => `${dia}-${tiempo}`
export const diaDe = (dia: number, semana = 0) => ({ ...DIAS[dia - 1], fecha: fechaDe(dia, semana).getDate() })
export const textoTiempo = (t: TiempoComida) => TIEMPOS.find(x => x.id === t)!.nombre
/** «la comida del sábado» / «el desayuno del sábado». */
export const conArticulo = (t: TiempoComida) => (t === 'desayuno' ? 'el desayuno' : `la ${t}`)

const TODOS = TIEMPOS.map(t => t.id)
/** Las comidas de un día: las que planea y las que ya tengan platillo. */
export const comidasDelDia = (comidas: Comidas | null, dia: number, tiempos: TiempoComida[] = TODOS) =>
  TIEMPOS.map(t => ({ tiempo: t.id, clave: clave(dia, t.id), comida: comidas?.[clave(dia, t.id)] })).filter(c => c.comida || tiempos.includes(c.tiempo))

export const CLAVES = DIAS.flatMap(d => TIEMPOS.map(t => clave(d.n, t.id)))
export const partes = (c: string) => {
  const [dia, tiempo] = c.split('-')
  return { dia: Number(dia), tiempo: tiempo as TiempoComida }
}

const plural = (n: number, uno: string, varios = `${uno}s`) => `${n} ${n === 1 ? uno : varios}`
export { plural }

export const resumenPlan = (comidas: Comidas | null, tiempos: TiempoComida[] = TODOS) => {
  const puestas = Object.values(comidas ?? {})
  const enCasa = puestas.filter(c => c.receta).length
  const fuera = puestas.length - enCasa
  const faltan = CLAVES.filter(c => !comidas?.[c] && tiempos.includes(partes(c).tiempo))
  return { enCasa, fuera, planeadas: puestas.length, total: puestas.length + faltan.length, faltan, cocinadas: puestas.filter(c => c.cocinado).length }
}

/** Orden para llenar la semana: primero la comida fuerte de cada día. */
const ORDEN: TiempoComida[] = ['comida', 'cena', 'desayuno']
/** Siguiente comida sin elegir. */
export const siguienteHueco = (comidas: Comidas | null, tiempos: TiempoComida[]) =>
  ORDEN.filter(t => tiempos.includes(t)).flatMap(t => DIAS.map(d => clave(d.n, t))).find(c => !comidas?.[c])

const desdeRecetas = (mapa: Record<string, string>): Comidas => Object.fromEntries(Object.entries(mapa).map(([k, receta]) => [k, { receta }]))

export const comidasBase = (tiempos: TiempoComida[]) =>
  desdeRecetas(Object.fromEntries(Object.entries(SEMANA_BASE).filter(([c]) => tiempos.includes(partes(c).tiempo))))

/** ¿La receta va con ese momento del día? */
export const esPara = (r: Receta, t: TiempoComida) =>
  t === 'desayuno' ? r.categoria_id === 'desayunos' : t === 'cena' ? ['sopas', 'antojitos', 'ensaladas'].includes(r.categoria_id) : r.categoria_id !== 'desayunos'

/** Llena los huecos sin tocar lo elegido: repite lo menos posible, prefiere las del menú y las que comparten ingredientes. */
export const llenar = (comidas: Comidas | null, tiempos: TiempoComida[], recetas: Receta[], preferidas: string[] = []): Comidas => {
  const nuevas: Comidas = { ...comidas }
  const veces = new Map<string, number>()
  const enUso = new Set<string>()
  const contar = (id: string) => {
    veces.set(id, (veces.get(id) ?? 0) + 1)
    ingredientesDe(id).forEach(i => enUso.add(i.ingrediente_id))
  }
  Object.values(nuevas).forEach(c => c.receta && contar(c.receta))
  for (let c = siguienteHueco(nuevas, tiempos); c; c = siguienteHueco(nuevas, tiempos)) {
    const { tiempo } = partes(c)
    const propias = recetas.filter(r => esPara(r, tiempo))
    const puntos = (r: Receta) => (veces.get(r.id) ?? 0) * 1000 + (preferidas.includes(r.id) ? 0 : 100) + ingredientesDe(r.id).filter(i => !enUso.has(i.ingrediente_id)).length
    const mejor = [...(propias.length ? propias : recetas)].sort((a, b) => puntos(a) - puntos(b))[0]
    if (!mejor) break
    nuevas[c] = { receta: mejor.id }
    contar(mejor.id)
  }
  return nuevas
}

/** Semana completa a partir de un menú prearmado, sin salirse de lo que promete. */
export const semanaDeMenu = (menu: MenuPrearmado, tiempos: TiempoComida[], recetas: Receta[]) => {
  const van = recetas.filter(r => (menu.tipo === 'vegetariana' ? r.etiquetas_dieta.includes('vegetariana') : menu.tipo === 'rapida' ? r.tiempo_total_min <= 30 : true))
  return llenar({}, tiempos, van, MENU_RECETAS.filter(m => m.menu_id === menu.id).map(m => m.receta_id))
}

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
