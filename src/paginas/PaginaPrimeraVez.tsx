import { useId } from 'react'
import { TarjetaContenido } from '../componentes/TarjetaContenido'
import type { MenuPrearmado } from '../entidades'
import iconoTiempo from '../assets/tiempo.svg'
import iconoPlatillos from '../assets/platillos.svg'
import './PaginaPrimeraVez.css'

const PASOS = ['Planea', 'Compra', 'Cocina'] as const

type Props = {
  nombre: string
  menus: MenuPrearmado[]
  /** Índice del paso actual de «Cómo funciona» (0 = Planea). */
  pasoActual?: number
  hrefEmpezarDeCero: string
  hrefMenu: (menu: MenuPrearmado) => string
}

/** Pantalla «00 · Primera vez» (Plan semanal sin plan): elige un menú prearmado o empieza de cero. */
export function PaginaPrimeraVez({ nombre, menus, pasoActual = 0, hrefEmpezarDeCero, hrefMenu }: Props) {
  const idMenus = useId()
  return (
    <div className="primera-vez">
      <header className="primera-vez-encabezado">
        <h1 className="primera-vez-titulo">
          Hola, {nombre}. <span>Elige un menú para empezar.</span>
        </h1>
        <ol className="pasos" aria-label="Cómo funciona">
          {PASOS.map((paso, i) => (
            <li key={paso} className={`paso${i === pasoActual ? ' is-actual' : ''}`} aria-current={i === pasoActual ? 'step' : undefined}>
              <span className="paso-numero" aria-hidden="true">{i + 1}</span>
              {paso}
            </li>
          ))}
        </ol>
      </header>

      <div className="primera-vez-acciones">
        <a href={hrefEmpezarDeCero} className="boton boton--contorno">
          Empezar de cero
        </a>
      </div>

      <section aria-labelledby={idMenus} className="primera-vez-seccion">
        <h2 id={idMenus} className="encabezado-seccion">
          Elige un menú
        </h2>
        <ul className="primera-vez-menus">
          {menus.map(menu => (
            <li key={menu.id}>
              <TarjetaContenido
                titulo={menu.nombre}
                href={hrefMenu(menu)}
                metadatos={[
                  { icono: iconoTiempo, texto: `${menu.tiempo_promedio_min} min` },
                  { icono: iconoPlatillos, texto: `${menu.num_platillos} platillos` },
                ]}
              />
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
