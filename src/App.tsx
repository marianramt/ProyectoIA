import { useEffect, useState } from 'react'
import { NavegacionPrincipal, type NavDestino } from './componentes/NavegacionPrincipal'
import { PieDePagina } from './componentes/PieDePagina'
import { PaginaPerfil, type Perfil } from './paginas/PaginaPerfil'
import { PaginaPrimeraVez } from './paginas/PaginaPrimeraVez'
import { PaginaVistaPreviaMenu } from './paginas/PaginaVistaPreviaMenu'
import { MENUS_PREARMADOS } from './entidades'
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

const PERFIL_INICIAL: Perfil = {
  nombre: 'Marian',
  usuario: 'marian',
  correo: '',
  evita: ['Lácteos'],
  dieta: 'sin-restriccion',
  noGusta: '',
}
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

const TITULOS_PENDIENTES: Record<string, string> = {
  'acerca-de': 'Acerca de',
  contacto: 'Contacto',
  'plan-semanal/nuevo': 'Nuevo plan',
  'plan-semanal/planear': 'Planear semana',
}

export default function App() {
  // La ruta (hash) decide qué se muestra y qué destino está activo, no el clic.
  const [ruta, setRuta] = useState(rutaDesdeHash)
  const [rutaAnterior, setRutaAnterior] = useState(RUTA_INICIAL)
  const [perfil, setPerfil] = useState<Perfil>(cargarPerfil)

  useEffect(() => {
    const onHash = () =>
      setRuta(prev => {
        const sig = rutaDesdeHash()
        if (sig !== prev) setRutaAnterior(prev)
        return sig
      })
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  // Al cambiar de ruta, la página vuelve arriba.
  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [ruta])

  const navegar = (id: string) => {
    window.location.hash = `/${id}`
  }

  const guardarPerfil = (p: Perfil) => {
    setPerfil(p)
    try {
      localStorage.setItem(CLAVE_PERFIL, JSON.stringify(p))
    } catch {
      /* almacenamiento no disponible: el cambio queda solo en memoria */
    }
  }

  const seccion = ruta.split('/')[0]
  const esPerfil = seccion === RUTA_PERFIL

  const contenido = () => {
    if (esPerfil)
      return (
        <PaginaPerfil
          perfil={perfil}
          onGuardar={guardarPerfil}
          onCancelar={() => navegar(rutaAnterior === RUTA_PERFIL ? RUTA_INICIAL : rutaAnterior)}
        />
      )
    if (ruta === 'plan-semanal')
      return (
        <PaginaPrimeraVez
          nombre={perfil.nombre}
          menus={MENUS_PREARMADOS}
          hrefEmpezarDeCero="#/plan-semanal/nuevo"
          hrefMenu={m => `#/plan-semanal/menu/${m.id}`}
        />
      )
    const menu = MENUS_PREARMADOS.find(m => ruta === `plan-semanal/menu/${m.id}`)
    if (menu)
      return (
        <PaginaVistaPreviaMenu
          key={menu.id}
          menu={menu}
          menus={MENUS_PREARMADOS}
          hrefMenu={m => `#/plan-semanal/menu/${m.id}`}
          hrefPlanSemanal="#/plan-semanal"
          hrefEmpezarDeCero="#/plan-semanal/nuevo"
          hrefUsarMenu="#/plan-semanal/planear"
        />
      )
    const titulo = TITULOS_PENDIENTES[ruta] ?? DESTINOS.find(d => d.id === seccion)?.texto ?? ''
    return (
      <div className="pagina-pendiente">
        <p className="pagina-pendiente-ruta">Pantalla en construcción</p>
        <h1>{titulo}</h1>
      </div>
    )
  }

  return (
    <div className="sitio">
      <NavegacionPrincipal
        destinos={DESTINOS}
        activoId={esPerfil ? '' : seccion}
        perfilActivo={esPerfil}
        onNavegar={navegar}
        usuaria={{
          nombre: perfil.nombre,
          iniciales: iniciales(perfil.nombre),
          detalle: 'Mi perfil y preferencias',
          href: `#/${RUTA_PERFIL}`,
        }}
      />
      <main className="pagina">{contenido()}</main>
      <PieDePagina
        leyenda="© 2026 · Planea, compra y cocina sin desperdicio"
        enlaces={[
          { texto: 'Acerca de', href: '#/acerca-de' },
          { texto: 'Contacto', href: '#/contacto' },
        ]}
      />
    </div>
  )
}
