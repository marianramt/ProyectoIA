import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { NavegacionPrincipal, type NavDestino } from './componentes/NavegacionPrincipal'
import { PieDePagina } from './componentes/PieDePagina'
import { Toast, type Aviso } from './componentes/Toast'
import { PaginaPerfil, type Perfil } from './paginas/PaginaPerfil'
import { PaginaPrimeraVez } from './paginas/PaginaPrimeraVez'
import { PaginaVistaPreviaMenu } from './paginas/PaginaVistaPreviaMenu'
import { PaginaEmpezar } from './paginas/PaginaEmpezar'
import { PaginaPlanear } from './paginas/PaginaPlanear'
import { PaginaElegir, type Eleccion } from './paginas/PaginaElegir'
import { PaginaCambiar } from './paginas/PaginaCambiar'
import { PaginaLista } from './paginas/PaginaLista'
import { PaginaPdf } from './paginas/PaginaPdf'
import { PaginaHoy } from './paginas/PaginaHoy'
import { PaginaReceta } from './paginas/PaginaReceta'
import { PaginaRecetas } from './paginas/PaginaRecetas'
import { PaginaColecciones } from './paginas/PaginaColecciones'
import { PaginaCierre } from './paginas/PaginaCierre'
import { CAMBIOS_SUGERIDOS, MENUS_PREARMADOS, PLAN_4_DIAS, SEMANA, TIEMPOS, recetaPorId, type MenuPrearmado, type Receta, type TiempoComida } from './entidades'
import {
  CLAVES, calcularLista, cargarSemana, clave, comidasBase, comidasDeMenu, completarSemana, conArticulo, diaDe, formatoCompra, guardarSemana,
  huecoParaReceta, ingredientesDe, partes, plural, porSeccion, recetasAptas, resumenPlan, textoTiempo, yaLoTienes, type Comidas, type EstadoSemana,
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
const navegar = (id: string) => { window.location.hash = `/${id}` }
const hrefMenu = (m: MenuPrearmado) => `#/plan-semanal/menu/${m.id}`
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
  const [semana, setSemana] = useState<EstadoSemana>(() => cargarSemana(cargarPerfil().personas))
  const [aviso, setAviso] = useState<Aviso | null>(null)
  const numAviso = useRef(0)

  useEffect(() => {
    const onHash = () => {
      const sig = rutaDesdeHash()
      if (sig === rutaRef.current) return
      setRutaAnterior(rutaRef.current)
      rutaRef.current = sig
      setRuta(sig)
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  // Al cambiar de ruta, la página vuelve arriba.
  useEffect(() => { window.scrollTo({ top: 0 }) }, [ruta])
  useEffect(() => guardarSemana(semana), [semana])

  const cerrarAviso = useCallback(() => setAviso(null), [])
  const avisar = (a: Omit<Aviso, 'id'>) => setAviso({ ...a, id: ++numAviso.current })

  /** Aplica un cambio y ofrece «Deshacer», que devuelve la semana a como estaba. */
  const aplicar = (cambio: Partial<EstadoSemana>, titulo: string, mensaje?: string) => {
    const antes = semana
    setSemana({ ...semana, ...cambio })
    avisar({ titulo, mensaje, accion: { texto: 'Deshacer', alPulsar: () => { setSemana(antes); cerrarAviso() } } })
  }

  const { personas, comidas, guardadas } = semana
  const aptas = useMemo(() => recetasAptas(perfil), [perfil])
  const lista = useMemo(() => calcularLista(comidas, personas), [comidas, personas])
  /** Si el plan cambió después de comprar, la lista sigue siendo la anterior hasta «Actualizar lista». */
  const listaVisible = useMemo(() => calcularLista(semana.comidasDeLista ?? comidas, personas), [semana.comidasDeLista, comidas, personas])

  /* ---------- Planea ---------- */

  const planNuevo = (nuevas: Comidas): Partial<EstadoSemana> => ({ comidas: nuevas, recurrente: true, comprados: [], enCasa: [], comidasDeLista: null, ultimoCambio: null })

  const empezarDeCero = () => {
    if (resumenPlan(comidas).planeadas) aplicar(planNuevo({}), 'Empezaste de cero', 'Quitamos los platillos de esta semana.')
    else setSemana({ ...semana, ...planNuevo({}) })
    navegar('plan-semanal/planear')
  }
  const usarMenu = (m: MenuPrearmado) => {
    const nuevas = comidasDeMenu(m.id)
    aplicar(planNuevo(nuevas), `${m.nombre} en tu plan`, `${Object.keys(nuevas).length} comidas listas. Solo falta el sábado.`)
    navegar('plan-semanal/planear')
  }
  const usarPlan4Dias = () => {
    aplicar(planNuevo(Object.fromEntries(PLAN_4_DIAS.map(p => [clave(p.dia, 'comida'), { receta: p.receta }]))), 'Plan en tu semana', 'Revisa los días y completa lo que falta.')
    navegar('plan-semanal/planear')
  }
  const repetirSemana = () => {
    const nuevas = comidasBase()
    CAMBIOS_SUGERIDOS.forEach(c => { nuevas[c.clave] = { receta: c.receta } })
    aplicar(planNuevo(nuevas), 'Repetiste tu semana', `${Object.keys(nuevas).length} comidas, con 2 cambios. Solo falta el sábado.`)
    navegar('plan-semanal/planear')
  }
  /** Desde el cierre: la semana que acaba de cocinar, sin marcas de cocinado. */
  const repetirEstaSemana = () => {
    const nuevas: Comidas = Object.fromEntries(Object.entries(comidas ?? {}).map(([k, c]) => [k, { ...c, cocinado: undefined }]))
    aplicar(planNuevo(nuevas), 'Repetiste tu semana', `${plural(Object.keys(nuevas).length, 'comida')}, igual que esta semana.`)
    navegar('plan-semanal/planear')
  }
  const completar = () => {
    const nuevas = completarSemana(comidas)
    const sumadas = Object.keys(nuevas).length - Object.keys(comidas ?? {}).length
    aplicar({ comidas: nuevas }, 'Semana completada', `Sumamos ${plural(sumadas, 'platillo')} que comparten ingredientes.`)
  }
  const comerFuera = () => {
    const faltan = CLAVES.filter(c => !comidas?.[c])
    aplicar({ comidas: { ...comidas, ...Object.fromEntries(faltan.map(c => [c, { receta: null }])) } }, 'Tu semana está lista', `Marcamos ${plural(faltan.length, 'comida')} fuera de casa.`)
  }

  const agregar = (c: string, { receta, porciones, doble }: Eleccion) => {
    const { dia, tiempo } = partes(c)
    const nuevas: Comidas = { ...comidas, [c]: { receta: receta.id, ...(porciones !== personas && { porciones }), ...(doble && { doble }) } }
    if (doble && dia < 7) nuevas[clave(dia + 1, 'comida')] = { receta: receta.id, sobras: true }
    const suma = calcularLista(nuevas, personas).length - lista.length
    const d = diaDe(dia)
    aplicar(
      { comidas: nuevas, recurrente: true },
      `${receta.nombre} en tu plan`,
      `${capital(d.nombre)} ${d.fecha} · ${textoTiempo(tiempo)}${suma > 0 ? ` · +${plural(suma, 'artículo')} a tu lista` : ''}`,
    )
    navegar('plan-semanal/planear')
  }
  const agregarDondeQuepa = (receta: Receta) => {
    const h = huecoParaReceta(comidas)
    if (!h.libre) {
      avisar({ titulo: 'Tu semana ya está completa', mensaje: 'Cambia un platillo para hacerle lugar.', accion: { texto: 'Ver mi semana', alPulsar: () => { cerrarAviso(); navegar('plan-semanal/planear') } } })
      return
    }
    agregar(clave(h.dia, h.tiempo), { receta, porciones: personas, doble: false })
  }
  const planearColeccion = (nombre: string, suyas: Receta[]) => {
    const nuevas: Comidas = { ...comidas }
    let sumadas = 0
    for (const r of suyas) {
      const h = huecoParaReceta(nuevas)
      if (!h.libre) break
      nuevas[clave(h.dia, h.tiempo)] = { receta: r.id }
      sumadas++
    }
    if (sumadas) aplicar({ comidas: nuevas, recurrente: true }, `${nombre} en tu plan`, `Sumamos ${plural(sumadas, 'receta')} a tu semana.`)
    else avisar({ titulo: `${nombre} ya está en tu plan` })
    navegar('plan-semanal/planear')
  }

  const cambiarPlatillo = (c: string, nueva: Receta) => {
    if (!comidas) return
    const anterior = recetaPorId(comidas[c].receta!)!
    const { dia, tiempo } = partes(c)
    aplicar(
      { comidas: { ...comidas, [c]: { receta: nueva.id } }, comidasDeLista: semana.comidasDeLista ?? comidas, ultimoCambio: { de: anterior.nombre, a: nueva.nombre } },
      `Cambiaste ${anterior.nombre} por ${nueva.nombre}`,
      `${capital(diaDe(dia).nombre)} ${diaDe(dia).fecha} · ${textoTiempo(tiempo)}. Tu lista quedó desactualizada.`,
    )
    navegar('lista-super')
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
  const descargar = () => {
    try {
      const lineas: LineaPdf[] = [
        { texto: 'Lista del súper', tam: 20, salto: 20 },
        { texto: `${SEMANA.textoLargo} · ${plural(personas, 'persona')} · ${plural(porComprar.length, 'artículo')}`, tam: 9 },
        ...porSeccion(porComprar).flatMap(({ seccion, articulos }): LineaPdf[] => [
          { texto: `${seccion.orden}. ${seccion.nombre.toUpperCase()}`, tam: 9, negrita: true, salto: 28 },
          ...articulos.flatMap((a, i): LineaPdf[] => [
            { texto: formatoCompra(a.cantidad, a.ingrediente.unidad_base), negrita: true, salto: i ? 17 : 18 },
            { texto: a.ingrediente.nombre, x: 80, salto: 0 },
          ]),
        ]),
        { texto: 'Si cambias tu plan, descárgala de nuevo.', tam: 9, salto: 30 },
      ]
      const url = URL.createObjectURL(crearPdf(lineas))
      const a = document.createElement('a')
      a.href = url
      a.download = SEMANA.archivo
      a.click()
      setTimeout(() => URL.revokeObjectURL(url), 10000)
      avisar({ titulo: 'Lista descargada', mensaje: SEMANA.archivo, accion: { texto: 'Abrir', alPulsar: () => { cerrarAviso(); navegar('lista-super/pdf') } } })
    } catch {
      avisar({ tono: 'error', titulo: 'No pudimos descargar tu lista', mensaje: 'Tu lista está guardada.', accion: { texto: 'Reintentar', alPulsar: descargar } })
    }
  }
  /** Sin servidor no hay enlace que compartir: se comparte el texto de la lista. */
  const compartir = async () => {
    const texto = [`Lista del súper · ${SEMANA.texto}`, ...porSeccion(porComprar).flatMap(s => ['', s.seccion.nombre, ...s.articulos.map(a => `- ${a.ingrediente.nombre}: ${formatoCompra(a.cantidad, a.ingrediente.unidad_base)}`)])].join('\n')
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

  const guardarPerfil = (p: Perfil) => {
    setPerfil(p)
    if (p.personas !== perfil.personas) setSemana(s => ({ ...s, personas: p.personas }))
    try {
      localStorage.setItem(CLAVE_PERFIL, JSON.stringify(p))
    } catch {
      /* almacenamiento no disponible: el cambio queda solo en memoria */
    }
    const ocultas = aptas.filter(r => !recetasAptas(p).includes(r)).length
    avisar({ titulo: 'Cambios guardados', mensaje: ocultas ? `Quitamos ${plural(ocultas, 'receta')} que no van con tus preferencias.` : undefined })
  }
  const guardarReceta = (r: Receta) => {
    const estaba = guardadas.includes(r.id)
    setSemana({ ...semana, guardadas: estaba ? guardadas.filter(x => x !== r.id) : [r.id, ...guardadas] })
    avisar(estaba ? { titulo: 'Receta quitada de Colecciones' } : { titulo: 'Receta guardada', mensaje: 'Está en Colecciones · Favoritas.' })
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
    const inicioPlan = { menus: MENUS_PREARMADOS, hrefMenu, onEmpezarDeCero: empezarDeCero, onUsarMenu: usarMenu, onUsarPlan4Dias: usarPlan4Dias }
    const menu = sub === 'menu' ? MENUS_PREARMADOS.find(m => m.id === a) : undefined
    if (menu) return <PaginaVistaPreviaMenu key={menu.id} menu={menu} menus={MENUS_PREARMADOS} personas={personas} onPersonas={n => setSemana({ ...semana, personas: n })} hrefMenu={hrefMenu} hrefPlanSemanal="#/plan-semanal" onEmpezarDeCero={empezarDeCero} onUsarMenu={usarMenu} />
    if (sub === 'elegir' && esDia(Number(a)) && esTiempo(b))
      return <PaginaElegir key={ruta} dia={Number(a)} tiempo={b} recetaInicial={c} comidas={comidas} personas={personas} lista={lista} recetas={aptas} onAgregar={e => agregar(clave(Number(a), b), e)} />
    if (sub === 'cambiar' && comidas && esDia(Number(a)) && esTiempo(b))
      return <PaginaCambiar dia={Number(a)} tiempo={b} comidas={comidas} personas={personas} lista={listaVisible} recetas={aptas} onMover={(d, t) => navegar(`plan-semanal/cambiar/${d}/${t}`)} onCambiar={cambiarPlatillo} />
    if (sub === 'cierre' && resumenPlan(comidas).enCasa)
      return <PaginaCierre comidas={comidas!} personas={personas} onPersonas={cambiarPersonas} onRepetir={repetirEstaSemana} onArmar={() => { aplicar({ ...planNuevo({}), comidas: null }, 'Semana cerrada', 'Elige cómo armar la siguiente.'); navegar('plan-semanal/empezar') }} />
    if (sub === 'empezar' || (!comidas && semana.recurrente && !sub))
      return <PaginaEmpezar {...inicioPlan} personas={personas} onPersonas={n => setSemana({ ...semana, personas: n })} onRepetir={repetirSemana} />
    if (sub === 'planear' || comidas)
      return (
        <PaginaPlanear
          // Al cambiar el plan se vuelve a proponer el siguiente hueco.
          key={Object.keys(comidas ?? {}).length}
          comidas={comidas}
          personas={personas}
          lista={lista}
          recetas={aptas}
          onPersonas={cambiarPersonas}
          onCompletar={completar}
          onComerFuera={comerFuera}
          hrefElegir={(d, t, r) => `#/plan-semanal/elegir/${d}/${t}${r ? `/${r.id}` : ''}`}
        />
      )
    return <PaginaPrimeraVez {...inicioPlan} nombre={perfil.nombre} />
  }

  const contenido = () => {
    if (esPerfil) return <PaginaPerfil perfil={perfil} onGuardar={guardarPerfil} onCancelar={() => navegar(rutaAnterior === RUTA_PERFIL ? RUTA_INICIAL : rutaAnterior)} />
    if (seccion === 'plan-semanal') return planSemanalRuta()

    if (seccion === 'lista-super') {
      if (tramos[1] === 'pdf' && porComprar.length) return <PaginaPdf articulos={porComprar} personas={personas} />
      return (
        <PaginaLista
          articulos={listaVisible}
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
        const d = diaDe(dia)
        const esHoy = dia === SEMANA.hoy
        return (
          <PaginaReceta
            key={ruta}
            receta={receta}
            porciones={comida.porciones ?? personas}
            migas={[{ texto: 'Inicio', href: '#/inicio' }, { texto: receta.nombre }]}
            momento={{ esHoy, corto: esHoy ? `Hoy ${tiempo === 'desayuno' ? 'al desayuno' : `a ${conArticulo(tiempo)}`}` : `${capital(d.nombre)} ${d.fecha}`, largo: `${capital(d.nombre)} ${d.fecha} · ${textoTiempo(tiempo)}` }}
            tieneTodo={tieneTodo(receta)}
            guardada={guardadas.includes(receta.id)}
            cocinada={!!comida.cocinado}
            onGuardar={() => guardarReceta(receta)}
            onTerminar={() => aplicar({ comidas: { ...comidas, [c]: { ...comida, cocinado: true } } }, '¡Buen provecho!', `Marcamos ${receta.nombre} como cocinado.`)}
            hrefCambiar={`#/plan-semanal/cambiar/${dia}/${tiempo}`}
          />
        )
      }
      return <PaginaHoy comidas={comidas} personas={personas} lista={listaVisible} comprados={semana.comprados} enCasa={semana.enCasa} />
    }

    if (seccion === 'recetas') {
      const receta = tramos[1] ? recetaPorId(tramos[1]) : undefined
      if (receta)
        return (
          <PaginaReceta key={ruta} receta={receta} porciones={personas} migas={[{ texto: 'Recetas', href: '#/recetas' }, { texto: receta.nombre }]} tieneTodo={tieneTodo(receta)} guardada={guardadas.includes(receta.id)} cocinada={false} onGuardar={() => guardarReceta(receta)} onAgregar={() => agregarDondeQuepa(receta)} />
        )
      return <PaginaRecetas recetas={aptas} personas={personas} lista={lista} hrefReceta={hrefReceta} onAgregar={agregarDondeQuepa} />
    }

    if (seccion === 'colecciones')
      return <PaginaColecciones guardadas={guardadas.map(recetaPorId).filter((r): r is Receta => !!r)} comidas={comidas} personas={personas} lista={lista} hrefReceta={hrefReceta} onPlanear={planearColeccion} />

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
