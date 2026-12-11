import type { ButtonHTMLAttributes } from 'react'
import './BotonIcono.css'

type Props = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> & {
  /** Describe la acción: no hay texto visible. */
  'aria-label': string
  /** URL del SVG (24 × 24). */
  icono: string
}

/**
 * Botón icono (Figma «Botón icono_example»): 44 × 44.
 * Estados: Default · Hover (muted) · Presionado (muted-pressed) · Foco (ring 2 px) · Deshabilitado (opacidad 0,4).
 */
export function BotonIcono({ icono, className, type = 'button', ...resto }: Props) {
  return (
    <button type={type} className={`boton-icono${className ? ` ${className}` : ''}`} {...resto}>
      <img src={icono} alt="" width={24} height={24} />
    </button>
  )
}
