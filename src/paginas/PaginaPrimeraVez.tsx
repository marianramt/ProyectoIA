import { useId } from 'react'
import { Boton } from '../componentes/Boton'
import { EncabezadoSeccion } from '../componentes/Encabezado'
import { ListaMenus } from '../componentes/ListaMenus'
import { ListaMenusMovil, PanelPlan4Dias } from '../componentes/MenuTarjeta'
import { useEsMovil } from '../componentes/useEsMovil'
import type { MenuPrearmado } from '../entidades'
import './PaginaPrimeraVez.css'

const PASOS = ['Planea', 'Compra', 'Cocina'] as const

type Props = {
  nombre: string
  menus: MenuPrearmado[]
  /** Índice del paso actual de «Cómo funciona» (0 = Planea). */
  pasoActual?: number
  hrefMenu: (menu: MenuPrearmado) => string
  onEmpezarDeCero: () => void
  onUsarMenu: (menu: MenuPrearmado) => void
  onUsarPlan4Dias: () => void
}

/** Pantallas «00 · Primera vez» y «12a · Primera vez · móvil»: elige un menú prearmado o empieza de cero. */
export function PaginaPrimeraVez({ nombre, menus, pasoActual = 0, hrefMenu, onEmpezarDeCero, onUsarMenu, onUsarPlan4Dias }: Props) {
  const idMenus = useId()
  const esMovil = useEsMovil()
  return (
    <div className="pantalla pantalla--columna">
      <header className="encabezado">
        <h1 className="encabezado-titulo">
          Hola, {nombre}<span className="encabezado-punto">. </span>
          <span className="encabezado-detalle">Elige un menú para empezar.</span>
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

      {esMovil ? (
        <PanelPlan4Dias onUsar={onUsarPlan4Dias} />
      ) : (
        <div><Boton variante="contorno" onClick={onEmpezarDeCero}>Empezar de cero</Boton></div>
      )}

      <section aria-labelledby={idMenus} className="seccion">
        <EncabezadoSeccion id={idMenus} titulo={esMovil ? 'Más menús' : 'Elige un menú'} />
        {esMovil ? <ListaMenusMovil menus={menus} hrefMenu={hrefMenu} onUsar={onUsarMenu} variante="suave" /> : <ListaMenus menus={menus} hrefMenu={hrefMenu} />}
      </section>
      {esMovil && <Boton variante="fantasma" onClick={onEmpezarDeCero}>Empezar de cero</Boton>}
    </div>
  )
}
