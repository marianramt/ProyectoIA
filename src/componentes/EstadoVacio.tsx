import type { ReactNode } from 'react'
import { Icono } from './Icono'
import './EstadoVacio.css'

type Props = { icono: string; titulo: string; descripcion: string; children?: ReactNode; alto?: boolean }

/** Estado vacío (Figma «Estado vacío_example»): icono, mensaje y acciones. */
export function EstadoVacio({ icono, titulo, descripcion, children, alto = false }: Props) {
  return (
    <section className={`estado-vacio${alto ? ' estado-vacio--alto' : ''}`}>
      <span className="estado-vacio-icono">
        <Icono src={icono} size={32} />
      </span>
      <h2>{titulo}</h2>
      <p>{descripcion}</p>
      {children && <div className="estado-vacio-acciones">{children}</div>}
    </section>
  )
}
