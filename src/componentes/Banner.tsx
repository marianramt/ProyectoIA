import { Icono } from './Icono'
import info from '../assets/info.svg'
import './Banner.css'

type Props = { mensaje: string; accion: string; onAccion?: () => void; href?: string }

/** Notificación / Banner (tono informativo) con una sola acción. */
export function Banner({ mensaje, accion, onAccion, href }: Props) {
  return (
    <div className="banner" role="status">
      <Icono src={info} size={20} />
      <p>{mensaje}</p>
      {href ? <a href={href}>{accion}</a> : <button type="button" onClick={onAccion}>{accion}</button>}
    </div>
  )
}
