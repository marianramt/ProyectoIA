import type { SemanaResumida } from '../estado/semana'
import { Icono } from './Icono'
import sumar from '../assets/sumar.svg'
import './SelectorSemana.css'

type Props = {
  semanas: SemanaResumida[]
  activa: number
  /** Qué se cuenta de cada semana: sus comidas o los artículos de su lista. */
  dato: (s: SemanaResumida) => string
  onElegir: (n: number) => void
  onNueva: () => void
}

/** Una pestaña por semana: cada una con su plan y su lista. Agregar otra no toca las demás. */
export function SelectorSemana({ semanas, activa, dato, onElegir, onNueva }: Props) {
  const vacia = !semanas.find(s => s.n === activa)?.comidas
  return (
    <div className="semanas" role="group" aria-label="Elige la semana">
      {semanas.map(s => (
        <button key={s.n} type="button" className={`semana-opcion${s.n === activa ? ' is-activa' : ''}`} aria-pressed={s.n === activa} onClick={() => onElegir(s.n)}>
          <span>{s.titulo}</span>
          <span>{s.fechas} · {dato(s)}</span>
        </button>
      ))}
      {!vacia && (
        <button type="button" className="semana-opcion semana-opcion--nueva" onClick={onNueva}>
          <Icono src={sumar} size={18} />
          Planear otra semana
        </button>
      )}
    </div>
  )
}
