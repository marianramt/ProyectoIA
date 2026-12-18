import type { ReactNode } from 'react'
import { SelectorCantidad } from './SelectorCantidad'
import './Semana.css'

/** Barra de progreso de la semana. */
export function Progreso({ texto, valor, total }: { texto: string; valor: number; total: number }) {
  return (
    <div className="progreso">
      <p>{texto}</p>
      <div className="progreso-pista" role="progressbar" aria-label={texto} aria-valuemin={0} aria-valuemax={total} aria-valuenow={valor}>
        <span style={{ width: `${total ? (valor / total) * 100 : 0}%` }} />
      </div>
    </div>
  )
}

type BarraProps = { semana: string; detalle: string; personas: number; onPersonas: (n: number) => void; children?: ReactNode }

/** Barra «Resumen»: semana, personas y la acción principal. */
export function BarraResumen({ semana, detalle, personas, onPersonas, children }: BarraProps) {
  return (
    <section className="barra-resumen" aria-label="Resumen de la semana">
      <div className="barra-resumen-datos">
        <p>{semana}</p>
        <p>{detalle}</p>
      </div>
      <SelectorCantidad etiqueta="Personas" valor={personas} onCambio={onPersonas} />
      {children}
    </section>
  )
}

