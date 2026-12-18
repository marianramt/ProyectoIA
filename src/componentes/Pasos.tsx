import { Icono } from './Icono'
import check from '../assets/check.svg'
import './Pasos.css'

const PASOS = [
  { texto: 'Tu casa', href: '#/plan-semanal/empezar' },
  { texto: 'Tu menú', href: '#/plan-semanal/menu' },
  { texto: 'Revisa', href: '#/plan-semanal/revisar' },
]

/** Pasos del plan: en cuál vas y a cuáles puedes volver. */
export function Pasos({ actual }: { actual: 1 | 2 | 3 }) {
  return (
    <ol className="pasos" aria-label={`Paso ${actual} de ${PASOS.length}`}>
      {PASOS.map((p, i) => {
        const n = i + 1
        const hecho = n < actual
        const contenido = (
          <>
            <span className="paso-numero">{hecho ? <Icono src={check} size={14} /> : n}</span>
            {p.texto}
          </>
        )
        return (
          <li key={p.texto} className={hecho ? 'is-hecho' : n === actual ? 'is-actual' : ''} aria-current={n === actual ? 'step' : undefined}>
            {hecho ? <a className="paso" href={p.href}>{contenido}</a> : <span className="paso">{contenido}</span>}
          </li>
        )
      })}
    </ol>
  )
}
