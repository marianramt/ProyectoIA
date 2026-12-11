import { useId } from 'react'
import { BotonIcono } from './BotonIcono'
import iconoRestar from '../assets/restar.svg'
import iconoSumar from '../assets/sumar.svg'
import './SelectorCantidad.css'

type Props = {
  etiqueta: string
  valor: number
  min?: number
  max?: number
  paso?: number
  onCambio: (valor: number) => void
}

/**
 * Selector de cantidad (Figma «Selector de cantidad_example»): − valor +.
 * Valor en [min, max] con clamp. Interacción: Default · Foco (ring 2 px cuando el valor tiene foco).
 * Guards: en min «Restar» deshabilitado · en max «Sumar» deshabilitado.
 */
export function SelectorCantidad({ etiqueta, valor, min = 1, max = 6, paso = 1, onCambio }: Props) {
  const id = useId()
  const fijar = (v: number) => onCambio(Math.min(max, Math.max(min, Math.round(v))))
  return (
    <div className="selector-cantidad">
      <label htmlFor={id} className="selector-cantidad-etiqueta">
        {etiqueta}
      </label>
      <span className="selector-cantidad-espacio" aria-hidden="true" />
      <BotonIcono icono={iconoRestar} aria-label={`Restar ${etiqueta.toLowerCase()}`} disabled={valor <= min} onClick={() => fijar(valor - paso)} />
      <input
        id={id}
        className="selector-cantidad-valor"
        type="number"
        inputMode="numeric"
        min={min}
        max={max}
        step={paso}
        value={valor}
        onChange={e => {
          const v = e.target.valueAsNumber
          if (!Number.isNaN(v)) fijar(v)
        }}
      />
      <BotonIcono icono={iconoSumar} aria-label={`Sumar ${etiqueta.toLowerCase()}`} disabled={valor >= max} onClick={() => fijar(valor + paso)} />
    </div>
  )
}
