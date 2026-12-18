import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Icono } from './Icono'
import flecha from '../assets/flecha.svg'

type Variante = 'principal' | 'contorno' | 'suave' | 'fantasma' | 'destacado' | 'inverso'

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variante?: Variante
  /** Con href se dibuja como enlace. */
  href?: string
  /** Círculo con flecha al final (principal y destacado). */
  conFlecha?: boolean
  icono?: string
  children: ReactNode
}

/** Botón de acción (Figma «Botón» y «Botón de acción»). Los estados viven en estilos/boton.css. */
export function Boton({ variante = 'principal', href, conFlecha = variante === 'destacado', icono, className = '', children, type = 'button', ...resto }: Props) {
  const clases = `boton boton--${variante}${conFlecha && variante === 'principal' ? ' boton--con-flecha' : ''} ${className}`.trim()
  const contenido = (
    <>
      {icono && <Icono src={icono} size={18} />}
      {children}
      {conFlecha && (
        <span className="boton-circulo" aria-hidden="true">
          <Icono src={flecha} size={18} />
        </span>
      )}
    </>
  )
  if (href)
    return (
      <a href={href} className={clases}>
        {contenido}
      </a>
    )
  return (
    <button type={type} className={clases} {...resto}>
      {contenido}
    </button>
  )
}
