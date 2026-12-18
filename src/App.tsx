import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { NavegacionPrincipal, type NavDestino } from './componentes/NavegacionPrincipal'
import { PieDePagina } from './componentes/PieDePagina'
import { Toast, type Aviso } from './componentes/Toast'
import { PaginaPerfil, type Perfil } from './paginas/PaginaPerfil'
import { PaginaPasoCasa } from './paginas/PaginaPasoCasa'
import { PaginaPasoMenu } from './paginas/PaginaPasoMenu'
import { PaginaSemana } from './paginas/PaginaSemana'
import { PaginaElegir } from './paginas/PaginaElegir'
import { PaginaLista } from './paginas/PaginaLista'
import { PaginaPdf } from './paginas/PaginaPdf'
import { PaginaHoy } from './paginas/PaginaHoy'
import { PaginaReceta } from './paginas/PaginaReceta'
import { PaginaRecetas } from './paginas/PaginaRecetas'
import { PaginaColecciones } from './paginas/PaginaColecciones'
import { MENUS_PREARMADOS, RECETAS, SEMANA, TIEMPOS, recetaPorId, type MenuPrearmado, type Receta, type TiempoComida } from './entidades'
import {
  calcularBasicos, calcularLista, cargarSemana, clave, conArticulo, desdeDia, diaDe, enInicio, enSemana, esPara, formatoCompra, guardarSemana, ingredientesDe, llenar, partes, plural,
  porSeccion, recetasAptas, resumenPlan, semanaAnterior, semanaDe4Dias, semanaDeMenu, semanaRepetida, semanasDe, siguienteHueco, textoTiempo, textosSemana, vistaDeMenu, yaLoTienes, type Comidas, type EstadoSemana,
} from './estado/semana'
import { crearPdf, type LineaPdf } from './estado/pdf'
import inicio from './assets/inicio.svg'
import planSemanal from './assets/plan-semanal.svg'
import recetas from './assets/recetas.svg'
import listaSuper from './assets/lista-super.svg'
import colecciones from './assets/colecciones.svg'

const DESTINOS: NavDestino[] = [
  { id: 'inicio', texto: 'Inicio', icono: inicio, href: '#/inicio' },
  { id: 'plan-semanal', texto: 'Plan semanal', icono: planSemanal, href: '#/plan-semanal' },
  { id: 'recetas', texto: 'Recetas', icono: recetas, href: '#/recetas' },
  { id: 'lista-super', texto: 'Lista del súper', icono: listaSuper, href: '#/lista-super' },
  { id: 'colecciones', texto: 'Colecciones', icono: colecciones, href: '#/colecciones' },
]

const RUTA_PERFIL = 'perfil'
const RUTA_INICIAL = 'plan-semanal'
const SECCIONES = new Set([...DESTINOS.map(d => d.id), RUTA_PERFIL, 'acerca-de', 'contacto'])

/** Ruta actual a partir del hash (p. ej. «plan-semanal/menu/vegetariana»); una sección desconocida vuelve a la inicial. */
const rutaDesdeHash = () => {
  const ruta = window.location.hash.replace(/^#\/?/, '').replace(/\/$/, '')
  return SECCIONES.has(ruta.split('/')[0]) ? ruta : RUTA_INICIAL
}

const PERFIL_INICIAL: Perfil = { nombre: 'Marian', usuario: 'marian', correo: '', evita: [], dieta: 'sin-restriccion', noGusta: '', personas: 4 }
const CLAVE_PERFIL = 'proyectoia:perfil'

const cargarPerfil = (): Perfil => {
  try {
    const guardado = localStorage.getItem(CLAVE_PERFIL)
    return guardado ? { ...PERFIL_INICIAL, ...JSON.parse(guardado) } : PERFIL_INICIAL
  } catch {
    return PERFIL_INICIAL
  }
}

const iniciales = (nombre: string) => nombre.trim().charAt(0).toUpperCase() || '?'
const hrefReceta = (r: Receta) => `#/recetas/${r.slug}`
const esTiempo = (t: string | undefined): t is TiempoComida => TIEMPOS.some(x => x.id === t)
const esDia = (n: number) => Number.isInteger(n) && n >= 1 && n <= 7
const capital = (t: string) => t[0].toUpperCase() + t.slice(1)

export default function App() {
  // La ruta (hash) decide qué se muestra y qué destino está activo, no el clic.
  const [ruta, setRuta] = useState(rutaDesdeHash)
  const [rutaAnterior, setRutaAnterior] = useState(RUTA_INICIAL)
  const rutaRef = useRef(ruta)
  const [perfil, setPerfil] = useState<Perfil>(cargarPerfil)
  const [semana, setSemana] = useState<EstadoSemana>(() => {
    const guardada = cargarSemana(cargarPerfil().personas)
    return rutaDesdeHash() === 'inicio' ? enInicio(guardada) : guardada
  })
  const [aviso, setAviso] = useState<Aviso | null>(null)
  const numAviso = useRef(0)
  /** El aviso recién creado acompaña a la pantalla que abre su propia acción; con cualquier otra navegación se cierra. */
  const avisoNuevo = useRef(false)
  const conservarAviso = useRef(false)

  useEffect(() => {
    const onHash = () => {
      const sig = rutaDesdeHash()
      const conservar = conservarAviso.current
      conservarAviso.current = false
      if (sig === rutaRef.current) return
      if (!conservar) setAviso(null)
      setRutaAnterior(rutaRef.current)
      rutaRef.current = sig
      setRuta(sig)
      if (sig === 'inicio') setSemana(enInicio)
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  // Si la pestaña se quedó abierta y ya es otro día, las fechas se vuelven a calcular.
  useEffect(() => {
    const dia = new Date().toDateString()
    const revisar = () => { if (!document.hidden && new Date().toDateString() !== dia) window.location.reload() }
    document.addEventListener('visibilitychange', revisar)
    return () => document.removeEventListener('visibilitychange', revisar)
  }, [])

  // Al cambiar de ruta, la página vuelve arriba.
  useEffect(() => { window.scrollTo({ top: 0 }) }, [ruta])
  useEffect(() => guardarSemana(semana), [semana])

  const cerrarAviso = useCallback(() => setAviso(null), [])
  const avisar = (a: Omit<Aviso, 'id'>) => {
    setAviso({ ...a, id: ++numAviso.current })
    avisoNuevo.current = true
    queueMicrotask(() => { avisoNuevo.current = false })
  }
  const navegar = (id: string) => {
    const hash = `#/${id}`
    if (window.location.hash === hash) return
    conservarAviso.current = avisoNuevo.current
    window.location.hash = hash
  }

  /** Aplica un cambio y ofrece «Deshacer», que devuelve la semana a como estaba. */
  const aplicar = (cambio: Partial<EstadoSemana>, titulo: string, mensaje?: string) => {
    const antes = semana
    setSemana({ ...semana, ...cambio })
    avisar({ titulo, mensaje, accion: { texto: 'Deshacer', alPulsar: () => { setSemana(s => enSemana(antes, s.n)); cerrarAviso() } } })
  }

  const { personas, tiempos, comidas, guardadas } = semana
  const textos = textosSemana(semana.n)
  /** Primer día que se puede planear. */
  const desde = desdeDia(semana.n)
  const semanas = useMemo(() => semanasDe(semana), [semana])
  const verSemana = (n: number) => { cerrarAviso(); setSemana(s => enSemana(s, n)) }
  /** Abre la siguiente semana libre; las ya planeadas y sus listas no se tocan. */
  const nuevaSemana = () => {
    const ocupadas = semanas.filter(s => s.comidas).map(s => s.n)
    let n = SEMANA.propuesta
    while (ocupadas.includes(n)) n++
    verSemana(n)
    navegar('plan-semanal/empezar')
  }
  const aptas = useMemo(() => recetasAptas(perfil), [perfil])
  const lista = useMemo(() => calcularLista(comidas, personas), [comidas, personas])
  /** Si el plan cambió después de comprar, la lista sigue siendo la anterior hasta «Actualizar lista». */
  const listaVisible = useMemo(() => calcularLista(semana.comidasDeLista ?? comidas, personas), [semana.comidasDeLista, comidas, personas])
  const basicos = useMemo(() => calcularBasicos(semana.comidasDeLista ?? comidas, personas), [semana.comidasDeLista, comidas, personas])

  /* ---------- Planea ---------- */

  const planNuevo = (nuevas: Comidas): Partial<EstadoSemana> => ({ comidas: nuevas, recurrente: true, comprados: [], enCasa: [], comidasDeLista: null, ultimoCambio: null })

  /** Paso 2 → 3. Solo avisa (y deja deshacer) si había un plan que se reemplaza. */
  const estrenar = (nuevas: Comidas, titulo: string) => {
    if (resumenPlan(comidas).planeadas) aplicar(planNuevo(nuevas), titulo, 'Reemplazó el plan que tenías.')
    else setSemana({ ...semana, ...planNuevo(nuevas) })
  }
  const deMenu = (m: MenuPrearmado) => semanaDeMenu(m, tiempos, aptas, desde)
  const usarMenu = (m: MenuPrearmado) => {
    estrenar(deMenu(m), `${m.nombre} en tu plan`)
    navegar('plan-semanal/revisar')
  }
  const usarPlan4Dias = (plan: Comidas) => {
    estrenar(plan, 'Plan de 4 días listo')
    navegar('plan-semanal/revisar')
  }
  const anterior = semanaAnterior(semana)
  const repetida = () => semanaRepetida(anterior?.comidas, tiempos, aptas, desde)
  const repetirSemana = () => {
    estrenar(repetida(), anterior ? 'Repetiste tu semana' : 'Repetiste tu semana pasada')
    navegar('plan-semanal/revisar')
  }
  /** Platillo por platillo: empieza por la primera comida que falta y avanza sola. */
  const rutaSeguir = (c: string) => `plan-semanal/elegir/${c.replace('-', '/')}/seguir`
  const elegirYo = () => {
    estrenar({}, 'Empezaste de cero')
    navegar(rutaSeguir(siguienteHueco({}, tiempos, desde)!))
  }
  const completar = () => {
    const nuevas = llenar(comidas, tiempos, aptas, desde)
    const sumadas = Object.keys(nuevas).length - Object.keys(comidas ?? {}).length
    aplicar({ comidas: nuevas, recurrente: true }, 'Semana completada', `Sumamos ${plural(sumadas, 'platillo')} que comparten ingredientes.`)
  }

  /** Si un platillo era doble, libera la comida del día siguiente que usaba sus sobras. */
  const sinSobras = (c: string, plan: Comidas): Comidas => {
    const { dia } = partes(c)
    const sig = clave(dia + 1, 'comida')
    if (!plan[c]?.doble || !plan[sig]?.sobras) return plan
    const { [sig]: _, ...resto } = plan
    const propuesta = llenar(resto, ['comida'], aptas, desde)[sig]
    return propuesta ? { ...resto, [sig]: propuesta } : resto
  }
  const fijarPorciones = (c: string, n: number) => {
    if (comidas) setSemana({ ...semana, comidas: { ...comidas, [c]: { ...comidas[c], porciones: n === personas ? undefined : n } } })
  }
  const fijarDoble = (c: string, si: boolean) => {
    if (!comidas) return
    const base = sinSobras(c, comidas)
    const nuevas: Comidas = { ...base, [c]: { ...comidas[c], doble: si || undefined } }
    if (si) nuevas[clave(partes(c).dia + 1, 'comida')] = { receta: comidas[c].receta, sobras: true }
    setSemana({ ...semana, comidas: nuevas })
  }
  const comerFuera = (c: string) => {
    if (!comidas) return
    const { dia, tiempo } = partes(c)
    aplicar({ comidas: { ...sinSobras(c, comidas), [c]: { receta: null } } }, `${capital(conArticulo(tiempo))} del ${diaDe(dia).nombre}: fuera de casa`, 'Quitamos sus ingredientes de tu lista.')
  }

  /** De dónde venía al elegir un platillo, para regresar ahí. */
  const regreso = rutaAnterior === 'plan-semanal/revisar' || rutaAnterior.split('/')[0] === 'inicio' ? rutaAnterior : 'plan-semanal'
  const compraHecha = semana.comprados.length > 0

  const elegirPlatillo = (c: string, receta: Receta, seguir: boolean, porciones = personas) => {
    const anterior = comidas?.[c]?.receta ? recetaPorId(comidas[c].receta!) : undefined
    const { dia, tiempo } = partes(c)
    const nuevas: Comidas = { ...sinSobras(c, comidas ?? {}), [c]: { receta: receta.id, porciones: porciones === personas ? undefined : porciones } }
    const cuando = `${capital(diaDe(dia).nombre)} ${diaDe(dia, semana.n).fecha} · ${textoTiempo(tiempo)}`
    // S1-01-02: después de comprar, la lista avisa que el plan cambió.
    if (anterior && compraHecha) {
      aplicar({ comidas: nuevas, comidasDeLista: semana.comidasDeLista ?? comidas, ultimoCambio: { de: anterior.nombre, a: receta.nombre } }, `Cambiaste ${anterior.nombre} por ${receta.nombre}`, `${cuando}. Tu lista quedó desactualizada.`)
      navegar('lista-super')
      return
    }
    // Platillo por platillo, la barra de avance ya confirma cada elección.
    if (seguir) { cerrarAviso(); setSemana({ ...semana, comidas: nuevas, recurrente: true }) }
    else aplicar({ comidas: nuevas, recurrente: true }, anterior ? `Cambiaste ${anterior.nombre} por ${receta.nombre}` : `${receta.nombre} en tu plan`, cuando)
    const sig = seguir ? siguienteHueco(nuevas, tiempos, desde) : undefined
    navegar(sig ? rutaSeguir(sig) : seguir ? 'plan-semanal/revisar' : regreso)
  }
  const agregarDondeQuepa = (receta: Receta, porciones?: number) => {
    const propios = tiempos.filter(t => esPara(receta, t))
    const c = siguienteHueco(comidas, propios.length ? propios : tiempos, desde)
    if (!c) {
      avisar({ titulo: 'Tu semana ya está completa', mensaje: 'Cambia un platillo para hacerle lugar.', accion: { texto: 'Ver mi semana', alPulsar: () => { cerrarAviso(); navegar('plan-semanal') } } })
      return
    }
    elegirPlatillo(c, receta, false, porciones)
  }
  const planearColeccion = (nombre: string, suyas: Receta[]) => {
    const nuevas: Comidas = { ...comidas }
    let sumadas = 0
    for (const r of suyas) {
      const c = siguienteHueco(nuevas, tiempos, desde)
      if (!c) break
      nuevas[c] = { receta: r.id }
      sumadas++
    }
    if (sumadas) aplicar({ comidas: nuevas, recurrente: true }, `${nombre} en tu plan`, `Sumamos ${plural(sumadas, 'receta')} a tu semana.`)
    else avisar({ titulo: `${nombre} ya está en tu plan` })
    navegar('plan-semanal')
  }

  const cambiarPersonas = (n: number) => {
    if (n === personas) return
    aplicar({ personas: n }, `Ahora ${n === 1 ? 'es 1 persona' : `son ${n} personas`}`, lista.length ? 'Recalculamos las cantidades de tu lista del súper.' : undefined)
  }

  /* ---------- Compra ---------- */

  const alternar = (ids: string[], id: string) => (ids.includes(id) ? ids.filter(x => x !== id) : [...ids, id])

  const actualizarLista = () => {
    const cambio = semana.ultimoCambio
    setSemana({ ...semana, comidasDeLista: null, ultimoCambio: null })
    avisar({ titulo: 'Lista actualizada', mensaje: cambio ? `${cambio.a} en lugar de ${cambio.de} · ${plural(lista.length, 'artículo')}` : undefined })
  }
  const porComprar = listaVisible.filter(a => !semana.enCasa.includes(a.ingrediente.id))
  /** Lo que se lleva al súper: la compra y, al final, los básicos por revisar. */
  const paraLlevar = porSeccion([...porComprar, ...basicos.filter(a => !semana.enCasa.includes(a.ingrediente.id))])
  const descargar = () => {
    try {
      const lineas: LineaPdf[] = [
        { texto: 'Lista del súper', tam: 20, salto: 20 },
        { texto: `${textos.textoLargo} · ${plural(personas, 'persona')} · ${plural(porComprar.length, 'artículo')}`, tam: 9 },
        ...paraLlevar.flatMap(({ seccion, articulos }): LineaPdf[] => [
          { texto: `${seccion.orden}. ${[seccion.nombre, seccion.nota].filter(Boolean).join(' · ').toUpperCase()}`, tam: 9, negrita: true, salto: 28 },
          ...articulos.flatMap((a, i): LineaPdf[] => [
            { texto: formatoCompra(a.cantidad, a.ingrediente), negrita: true, salto: i ? 17 : 18 },
            { texto: a.ingrediente.nombre, x: 116, salto: 0 },
          ]),
        ]),
        { texto: 'Si cambias tu plan, descárgala de nuevo.', tam: 9, salto: 30 },
      ]
      const url = URL.createObjectURL(crearPdf(lineas))
      const a = document.createElement('a')
      a.href = url
      a.download = textos.archivo
      a.click()
      setTimeout(() => URL.revokeObjectURL(url), 10000)
      avisar({ titulo: 'Lista descargada', mensaje: textos.archivo, accion: { texto: 'Abrir', alPulsar: () => { cerrarAviso(); navegar('lista-super/pdf') } } })
    } catch {
      avisar({ tono: 'error', titulo: 'No pudimos descargar tu lista', mensaje: 'Tu lista está guardada.', accion: { texto: 'Reintentar', alPulsar: descargar } })
    }
  }
  /** Sin servidor no hay enlace que compartir: se comparte el texto de la lista. */
  const compartir = async () => {
    const texto = [`Lista del súper · ${textos.texto}`, ...paraLlevar.flatMap(s => ['', [s.seccion.nombre, s.seccion.nota].filter(Boolean).join(' · '), ...s.articulos.map(a => `- ${a.ingrediente.nombre}: ${formatoCompra(a.cantidad, a.ingrediente)}`)])].join('\n')
    try {
      if (navigator.share && window.matchMedia('(pointer: coarse)').matches) {
        await navigator.share({ title: 'Lista del súper', text: texto })
        return
      }
      await navigator.clipboard.writeText(texto)
      avisar({ titulo: 'Lista copiada', mensaje: 'Pégala en WhatsApp o donde quieras compartirla.' })
    } catch (e) {
      if (e instanceof DOMException && e.name === 'AbortError') return
      avisar({ tono: 'error', titulo: 'No pudimos compartir tu lista', mensaje: 'Descarga el PDF y envíalo.' })
    }
  }

  /* ---------- Perfil y recetas guardadas ---------- */

  const fijarPerfil = (p: Perfil) => {
    setPerfil(p)
    try {
      localStorage.setItem(CLAVE_PERFIL, JSON.stringify(p))
    } catch {
      /* almacenamiento no disponible: el cambio queda solo en memoria */
    }
  }
  const guardarPerfil = (p: Perfil) => {
    fijarPerfil(p)
    if (p.personas !== perfil.personas) setSemana(s => ({ ...s, personas: p.personas, otras: Object.fromEntries(Object.entries(s.otras).map(([n, d]) => [n, { ...d, personas: p.personas }])) }))
    const ocultas = aptas.filter(r => !recetasAptas(p).includes(r)).length
    avisar({ titulo: 'Cambios guardados', mensaje: ocultas ? `Quitamos ${plural(ocultas, 'receta')} que no van con tus preferencias.` : undefined })
  }
  const guardarReceta = (r: Receta) => {
    if (guardadas.includes(r.id)) {
      aplicar({ guardadas: guardadas.filter(x => x !== r.id) }, `Quitaste ${r.nombre} de Colecciones`)
      return
    }
    setSemana({ ...semana, guardadas: [r.id, ...guardadas] })
    avisar({ titulo: `Guardaste ${r.nombre}`, mensaje: 'Está en Colecciones · Favoritas.', accion: { texto: 'Ver', alPulsar: () => { cerrarAviso(); navegar('colecciones') } } })
  }
  const tieneTodo = (r: Receta) => ingredientesDe(r.id).every(i => semana.comprados.includes(i.ingrediente_id) || semana.enCasa.includes(i.ingrediente_id))

  /* ---------- Rutas ---------- */

  const tramos = ruta.split('/')
  const seccion = tramos[0]
  const esPerfil = seccion === RUTA_PERFIL

  const noEncontrada = (titulo: string) => (
    <div className="pagina-pendiente">
      <p className="pagina-pendiente-ruta">Pantalla en construcción</p>
      <h1>{titulo}</h1>
    </div>
  )

  const planSemanalRuta = () => {
    const [, sub, a, b, c] = tramos
    if ((sub === 'elegir' || sub === 'cambiar') && esDia(Number(a)) && esTiempo(b)) {
      const plan = resumenPlan(comidas, tiempos, desde)
      return (
        <PaginaElegir
          key={ruta}
          dia={Number(a)}
          semana={semana.n}
          guardadas={guardadas}
          onGuardar={guardarReceta}
          tiempo={b}
          comidas={comidas}
          personas={personas}
          lista={compraHecha ? listaVisible : lista}
          recetas={aptas}
          compraHecha={compraHecha}
          avance={c === 'seguir' ? { hechas: plan.planeadas, total: plan.total } : undefined}
          onElegir={r => elegirPlatillo(clave(Number(a), b), r, c === 'seguir')}
          onCompletar={() => { completar(); navegar('plan-semanal/revisar') }}
          hrefVolver={`#/${c === 'seguir' ? 'plan-semanal/revisar' : regreso}`}
        />
      )
    }
    if (sub === 'menu') {
      const plan4 = semanaDe4Dias(aptas, desde)
      return (
        <PaginaPasoMenu
          semana={semana.n ? textos.texto : undefined}
          anterior={anterior ? textosSemana(anterior.n).fechas : undefined}
          menus={MENUS_PREARMADOS.map(menu => ({ menu, vista: vistaDeMenu(menu.id, deMenu(menu), personas) }))}
          repetida={semana.recurrente ? { comidas: repetida(), vista: vistaDeMenu('repetir', repetida(), personas) } : undefined}
          plan4={plan4 ? vistaDeMenu('plan-4-dias', plan4, personas) : undefined}
          conPreferencias={aptas.length < RECETAS.length}
          onUsarMenu={usarMenu}
          onRepetir={repetirSemana}
          onPlan4Dias={() => plan4 && usarPlan4Dias(plan4)}
          onElegirYo={elegirYo}
        />
      )
    }
    if (comidas && sub !== 'empezar')
      return <PaginaSemana key={semana.n} semana={semana.n} semanas={semanas} onSemana={verSemana} onNueva={nuevaSemana} comidas={comidas} tiempos={tiempos} personas={personas} articulos={lista.length} revisando={sub === 'revisar'} onCompletar={completar} onPorciones={fijarPorciones} onDoble={fijarDoble} onFuera={comerFuera} />
    const planeada = semanas.find(s => s.comidas)
    const volver = planeada ? () => { if (!comidas) verSemana(planeada.n); navegar('plan-semanal') } : undefined
    return <PaginaPasoCasa semana={semana.n} planeadas={semanas.filter(s => s.comidas).map(s => s.n)} onSemana={verSemana} onCancelar={volver} preferencias={perfil} onPreferencias={p => fijarPerfil({ ...perfil, ...p })} personas={personas} tiempos={tiempos} onPersonas={n => setSemana({ ...semana, personas: n })} onTiempos={t => setSemana({ ...semana, tiempos: t })} />
  }

  const contenido = () => {
    if (esPerfil) return <PaginaPerfil perfil={perfil} onGuardar={guardarPerfil} onCancelar={() => navegar(rutaAnterior === RUTA_PERFIL ? RUTA_INICIAL : rutaAnterior)} />
    if (seccion === 'plan-semanal') return planSemanalRuta()

    if (seccion === 'lista-super') {
      if (tramos[1] === 'pdf' && porComprar.length) return <PaginaPdf semana={textos.textoLargo} secciones={paraLlevar} articulos={porComprar.length} personas={personas} />
      return (
        <PaginaLista
          key={semana.n}
          semana={semana.n}
          semanas={semanas}
          onSemana={verSemana}
          onNueva={nuevaSemana}
          articulos={listaVisible}
          basicos={basicos}
          platillos={Object.values(semana.comidasDeLista ?? comidas ?? {}).filter(c => c.receta).length}
          personas={personas}
          comprados={semana.comprados}
          enCasa={semana.enCasa}
          cambio={semana.comidasDeLista ? semana.ultimoCambio : null}
          onPersonas={cambiarPersonas}
          onComprado={id => setSemana({ ...semana, comprados: alternar(semana.comprados, id) })}
          onEnCasa={a => {
            const id = a.ingrediente.id
            if (semana.enCasa.includes(id)) setSemana({ ...semana, enCasa: alternar(semana.enCasa, id) })
            else aplicar({ enCasa: [...semana.enCasa, id] }, `${a.ingrediente.nombre}: ${yaLoTienes(id).toLowerCase()}`, 'Ya no cuenta para tu compra.')
          }}
          onActualizar={actualizarLista}
          onDescargar={descargar}
          onCompartir={compartir}
          onRepetir={repetirSemana}
        />
      )
    }

    if (seccion === 'inicio') {
      const c = tramos[1] === 'receta' ? tramos[2] : undefined
      const comida = c ? comidas?.[c] : undefined
      const receta = comida?.receta ? recetaPorId(comida.receta) : undefined
      if (c && comida && receta) {
        const { dia, tiempo } = partes(c)
        const d = diaDe(dia, semana.n)
        const esHoy = semana.n === 0 && dia === SEMANA.hoy
        return (
          <PaginaReceta
            key={ruta}
            receta={receta}
            porciones={comida.porciones ?? personas}
            migas={[semana.n ? { texto: 'Plan semanal', href: '#/plan-semanal' } : { texto: 'Inicio', href: '#/inicio' }, { texto: receta.nombre }]}
            momento={esHoy ? `Hoy ${tiempo === 'desayuno' ? 'al desayuno' : `a ${conArticulo(tiempo)}`}` : `${capital(d.nombre)} ${d.fecha}`}
            tieneTodo={tieneTodo(receta)}
            guardada={guardadas.includes(receta.id)}
            cocinada={!!comida.cocinado}
            onGuardar={() => guardarReceta(receta)}
            onTerminar={() => aplicar({ comidas: { ...comidas, [c]: { ...comida, cocinado: true } } }, '¡Buen provecho!', `Marcamos ${receta.nombre} como cocinado.`)}
            hrefCambiar={`#/plan-semanal/elegir/${dia}/${tiempo}`}
            sobras={!!comida.sobras}
            onPorciones={n => fijarPorciones(c, n)}
          />
        )
      }
      const proxima = semanas.find(s => s.n > 0 && s.comidas)
      return (
        <PaginaHoy
          comidas={semana.n ? null : comidas}
          tiempos={tiempos}
          comprados={semana.comprados}
          enCasa={semana.enCasa}
          proxima={proxima?.fechas}
          onVerProxima={() => { verSemana(proxima!.n); navegar('plan-semanal') }}
          onPlanear={() => { verSemana(proxima ? 0 : SEMANA.propuesta); navegar('plan-semanal/empezar') }}
        />
      )
    }

    if (seccion === 'recetas') {
      const receta = tramos[1] ? recetaPorId(tramos[1]) : undefined
      if (receta)
        return (
          <PaginaReceta key={ruta} receta={receta} porciones={personas} migas={[{ texto: 'Recetas', href: '#/recetas' }, { texto: receta.nombre }]} tieneTodo={tieneTodo(receta)} guardada={guardadas.includes(receta.id)} cocinada={false} onGuardar={() => guardarReceta(receta)} onAgregar={n => agregarDondeQuepa(receta, n)} />
        )
      return <PaginaRecetas guardadas={guardadas} onGuardar={guardarReceta} recetas={aptas} personas={personas} lista={lista} hrefReceta={hrefReceta} onAgregar={r => agregarDondeQuepa(r)} />
    }

    if (seccion === 'colecciones')
      return <PaginaColecciones guardadas={guardadas.map(recetaPorId).filter((r): r is Receta => !!r)} comidas={comidas} personas={personas} lista={lista} hrefReceta={hrefReceta} onGuardar={guardarReceta} onPlanear={planearColeccion} />

    return noEncontrada(seccion === 'contacto' ? 'Contacto' : 'Acerca de')
  }

  return (
    <div className="sitio">
      <NavegacionPrincipal
        destinos={DESTINOS}
        activoId={esPerfil ? '' : seccion}
        perfilActivo={esPerfil}
        onNavegar={navegar}
        usuaria={{ nombre: perfil.nombre, iniciales: iniciales(perfil.nombre), detalle: 'Mi perfil y preferencias', href: `#/${RUTA_PERFIL}` }}
      />
      <main className="pagina">{contenido()}</main>
      <PieDePagina
        leyenda="© 2026 · Planea, compra y cocina sin desperdicio"
        enlaces={[
          { texto: 'Acerca de', href: '#/acerca-de' },
          { texto: 'Contacto', href: '#/contacto' },
        ]}
      />
      <Toast aviso={aviso} onCerrar={cerrarAviso} />
    </div>
  )
}
