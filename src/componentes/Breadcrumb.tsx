import './Breadcrumb.css'

import { Icono } from './Icono'
import casa from '../assets/casa.svg'

export type Miga = { texto: string; href?: string }

/**
 * Breadcrumb (Figma «Breadcrumb_example» + «Breadcrumb / Ítem_example»).
 * Ítem: Enlace · Hover · Foco · Actual. El último es la página actual
 * (aria-current="page", no es enlace). El separador va por CSS y es decorativo.
 */
export function Breadcrumb({ migas }: { migas: Miga[] }) {
  return (
    <nav aria-label="Ruta de navegación" className="breadcrumb">
      <ol>
        {migas.map((m, i) => {
          const actual = i === migas.length - 1
          return (
            <li key={`${m.texto}-${i}`}>
              {actual || !m.href ? (
                <span className="breadcrumb-item is-actual" aria-current={actual ? 'page' : undefined}>
                  {m.texto}
                </span>
              ) : (
                <a className="breadcrumb-item" href={m.href}>
                  {m.href === '#/inicio' && <Icono src={casa} size={16} />}
                  {m.texto}
                </a>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
