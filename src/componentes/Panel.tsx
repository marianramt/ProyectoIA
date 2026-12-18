import { useId, type ReactNode } from 'react'
import { LineaDato } from './LineaDato'
import './Panel.css'

type Props = { etiqueta?: string; titulo: string; datos?: string; nota?: string; children?: ReactNode; acciones?: ReactNode; className?: string }

/** Panel oscuro: detalle de lo que se tiene seleccionado y su acción. */
export function Panel({ etiqueta, titulo, datos, nota, children, acciones, className = '' }: Props) {
  const id = useId()
  return (
    <aside className={`panel ${className}`} aria-labelledby={id}>
      {/* La key devuelve el panel arriba al elegir otra tarjeta */}
      <div key={titulo} className="panel-columna">
        {etiqueta && <p className="etiqueta etiqueta--panel">{etiqueta}</p>}
        <h2 id={id} className="panel-titulo">{titulo}</h2>
        {datos && <p className="panel-datos">{datos}</p>}
        {nota && <p className="panel-nota">{nota}</p>}
        {children}
      </div>
      {acciones && <div className="panel-acciones">{acciones}</div>}
    </aside>
  )
}

export function GrupoLineas({ titulo, lineas }: { titulo?: string; lineas: { texto: string; dato: string }[] }) {
  if (!lineas.length) return null
  return (
    <div className="panel-grupo">
      {titulo && <p className="etiqueta etiqueta--panel">{titulo}</p>}
      <ul>
        {lineas.map(l => <LineaDato key={l.texto} {...l} />)}
      </ul>
    </div>
  )
}
