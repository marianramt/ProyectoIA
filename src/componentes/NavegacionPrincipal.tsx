import { useCallback, useEffect, useId, useRef, useState } from 'react'
import marca from '../assets/marca.svg'
import iconoMenu from '../assets/menu.svg'
import iconoCerrar from '../assets/cerrar.svg'
import iconoChevron from '../assets/chevron-derecha.svg'
import './NavegacionPrincipal.css'

export type NavDestino = {
  id: string
  texto: string
  /** URL del SVG del icono (solo se muestra en el menú móvil). */
  icono: string
  href: string
}

export type Usuaria = {
  nombre: string
  iniciales: string
  detalle?: string
  href?: string
}

type Props = {
  destinos: NavDestino[]
  /** Ruta actual: decide qué destino está Activo (no el clic). */
  activoId: string
  onNavegar: (id: string) => void
  usuaria: Usuaria
  /** Por debajo de este ancho del contenedor se usa la versión Móvil. */
  breakpoint?: number
  /** true cuando la ruta actual es el perfil: marca avatar / fila de perfil con aria-current. */
  perfilActivo?: boolean
  /** Estado inicial del menú móvil (no controlado). */
  defaultMenuAbierto?: boolean
}

/** Icono monocromo que hereda el color del texto (currentColor) usando el SVG del diseño como máscara. */
function Icono({ src, size = 24 }: { src: string; size?: number }) {
  return (
    <span
      aria-hidden="true"
      className="navp-icono"
      style={{ width: size, height: size, WebkitMaskImage: `url("${src}")`, maskImage: `url("${src}")` }}
    />
  )
}

function Marca({ size }: { size: 40 | 44 }) {
  const glifo = size === 44 ? 19.8 : 18
  return (
    <span className="navp-marca" style={{ width: size, height: size }} aria-hidden="true">
      <img src={marca} alt="" width={glifo} height={glifo} />
    </span>
  )
}

function Avatar({ iniciales }: { iniciales: string }) {
  return (
    <span className="navp-avatar" aria-hidden="true">
      {iniciales}
    </span>
  )
}

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'

/**
 * Navegación principal.
 * Máquina 1 (Activo=1…n): la ruta actual marca el destino activo; clic ⇒ navega.
 * Máquina 2 (Menú, solo Móvil): Cerrado →(Abrir menú) Abierto →(✕ · Esc · overlay · destino) Cerrado.
 * Guards: en Abierto se bloquea el scroll y el foco queda atrapado en el panel;
 * al cerrar el foco vuelve a «Abrir menú». En escritorio el menú no puede estar abierto.
 */
export function NavegacionPrincipal({ destinos, activoId, onNavegar, usuaria, breakpoint = 768, perfilActivo = false, defaultMenuAbierto = false }: Props) {
  const [menuAbierto, setMenuAbierto] = useState(defaultMenuAbierto)
  const [esMovil, setEsMovil] = useState(false)
  const contenedorRef = useRef<HTMLDivElement>(null)
  const botonMenuRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const cerrarRef = useRef<HTMLButtonElement>(null)
  const menuId = useId()

  // Plataforma = ancho del contenedor (no del viewport), para que funcione igual dentro de cualquier layout.
  useEffect(() => {
    const el = contenedorRef.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => {
      const movil = entry.contentRect.width < breakpoint
      setEsMovil(movil)
      if (!movil && entry.contentRect.width > 0) setMenuAbierto(false) // guard: en ≥ md no existe Menú=Abierto
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [breakpoint])

  const cerrarMenu = useCallback((devolverFoco = true) => {
    setMenuAbierto(false)
    if (devolverFoco) requestAnimationFrame(() => botonMenuRef.current?.focus())
  }, [])

  // Entrada en Abierto: bloqueo de scroll + foco inicial en «Cerrar menú».
  useEffect(() => {
    if (!menuAbierto) return
    const overflowPrevio = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    cerrarRef.current?.focus()
    return () => {
      document.body.style.overflow = overflowPrevio
    }
  }, [menuAbierto])

  // Esc cierra y Tab queda atrapado dentro del panel.
  const onKeyDownPanel = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault()
      cerrarMenu()
      return
    }
    if (e.key !== 'Tab' || !panelRef.current) return
    const items = Array.from(panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE))
    if (items.length === 0) return
    const primero = items[0]
    const ultimo = items[items.length - 1]
    if (e.shiftKey && document.activeElement === primero) {
      e.preventDefault()
      ultimo.focus()
    } else if (!e.shiftKey && document.activeElement === ultimo) {
      e.preventDefault()
      primero.focus()
    }
  }

  const navegar = (e: React.MouseEvent, id: string, desdeMenu = false) => {
    e.preventDefault()
    onNavegar(id)
    if (desdeMenu) cerrarMenu()
  }

  return (
    <div ref={contenedorRef} className="navp-contenedor">
      <header className={`navp ${esMovil ? 'navp--movil' : 'navp--web'}`}>
        {!esMovil ? (
          <>
            <div className="navp-izquierda">
              <a href="#/" className="navp-marca-enlace" aria-label="Inicio" onClick={e => navegar(e, destinos[0].id)}>
                <Marca size={44} />
              </a>
            </div>
            <nav aria-label="Principal">
              <ul className="navp-lista">
                {destinos.map(d => {
                  const activo = d.id === activoId
                  return (
                    <li key={d.id}>
                      <a
                        href={d.href}
                        className={`navp-item${activo ? ' is-activo' : ''}`}
                        aria-current={activo ? 'page' : undefined}
                        onClick={e => navegar(e, d.id)}
                      >
                        {d.texto}
                      </a>
                    </li>
                  )
                })}
              </ul>
            </nav>
            <div className="navp-utilidades">
              <a href={usuaria.href ?? '#/perfil'} className={`navp-avatar-enlace${perfilActivo ? ' is-activo' : ''}`}
                aria-label={`Mi perfil (${usuaria.nombre})`}
                aria-current={perfilActivo ? 'page' : undefined}
              >
                <Avatar iniciales={usuaria.iniciales} />
              </a>
            </div>
          </>
        ) : (
          <div className="navp-barra">
            <a href="#/" className="navp-marca-enlace" aria-label="Inicio" onClick={e => navegar(e, destinos[0].id)}>
              <Marca size={40} />
            </a>
            <button
              ref={botonMenuRef}
              type="button"
              className="navp-boton-icono"
              aria-label="Abrir menú"
              aria-expanded={menuAbierto}
              aria-controls={menuId}
              onClick={() => setMenuAbierto(true)}
            >
              <Icono src={iconoMenu} />
            </button>
          </div>
        )}
      </header>

      {esMovil && (
        <div className={`navp-capa${menuAbierto ? ' is-abierto' : ''}`} hidden={!menuAbierto} onKeyDown={onKeyDownPanel}>
          <div className="navp-overlay" onClick={() => cerrarMenu()} aria-hidden="true" />
          <div ref={panelRef} id={menuId} className="navp-panel" role="dialog" aria-modal="true" aria-label="Menú">
            <div className="navp-panel-encabezado">
              <Marca size={44} />
              <button ref={cerrarRef} type="button" className="navp-boton-icono" aria-label="Cerrar menú" onClick={() => cerrarMenu()}>
                <Icono src={iconoCerrar} />
              </button>
            </div>
            <nav aria-label="Principal">
              <ul className="navp-lista-movil">
                {destinos.map(d => {
                  const activo = d.id === activoId
                  return (
                    <li key={d.id}>
                      <a
                        href={d.href}
                        className={`navp-item-movil${activo ? ' is-activo' : ''}`}
                        aria-current={activo ? 'page' : undefined}
                        onClick={e => navegar(e, d.id, true)}
                      >
                        <Icono src={d.icono} />
                        <span>{d.texto}</span>
                      </a>
                    </li>
                  )
                })}
              </ul>
            </nav>
            <div className="navp-espacio" />
            <a
              href={usuaria.href ?? '#/perfil'}
              className={`navp-perfil${perfilActivo ? ' is-activo' : ''}`}
              aria-current={perfilActivo ? 'page' : undefined}
              onClick={() => cerrarMenu(false)}
            >
              <Avatar iniciales={usuaria.iniciales} />
              <span className="navp-perfil-texto">
                <span className="navp-perfil-nombre">{usuaria.nombre}</span>
                {usuaria.detalle && <span className="navp-perfil-detalle">{usuaria.detalle}</span>}
              </span>
              <Icono src={iconoChevron} />
            </a>
          </div>
        </div>
      )}
    </div>
  )
}
