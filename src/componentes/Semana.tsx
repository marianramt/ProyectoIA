import { useEffect, useRef, type ReactNode } from 'react'
import { DIAS, SEMANA, TIEMPOS, type TiempoComida } from '../entidades'
import { resumenDia, type Comidas } from '../estado/semana'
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

type BarraProps = { detalle: string; personas: number; onPersonas: (n: number) => void; children?: ReactNode }

/** Barra «Resumen»: semana, personas y la acción principal. */
export function BarraResumen({ detalle, personas, onPersonas, children }: BarraProps) {
  return (
    <section className="barra-resumen" aria-label="Resumen de la semana">
      <div className="barra-resumen-datos">
        <p>{SEMANA.texto}</p>
        <p>{detalle}</p>
      </div>
      <SelectorCantidad etiqueta="Personas" valor={personas} onCambio={onPersonas} />
      {children}
    </section>
  )
}

type DiasProps = {
  comidas: Comidas | null
  /** Sin selección, las tarjetas son solo informativas. */
  activo?: number
  onElegir?: (dia: number) => void
  estadoDe?: (dia: number) => string | undefined
}

/** Los 7 días (Figma «Resumen_example»). En móvil se deslizan en horizontal. */
export function DiasSemana({ comidas, activo, onElegir, estadoDe }: DiasProps) {
  const ref = useRef<HTMLUListElement>(null)
  // En pantallas angostas, deja a la vista el día activo (solo mueve la fila, no la página).
  useEffect(() => {
    const ul = ref.current
    const li = activo ? (ul?.children[activo - 1] as HTMLElement | undefined) : undefined
    if (ul && li) ul.scrollLeft = li.offsetLeft - ul.offsetLeft - (ul.clientWidth - li.offsetWidth) / 2
  }, [activo])
  return (
    <div className="dias-contenedor">
      <ul ref={ref} className="dias" aria-label="Días de la semana">
        {DIAS.map(d => {
          const r = resumenDia(comidas, d.n)
          const contenido = (
            <>
              <span className="dia-nombre">{d.corto} {d.fecha}</span>
              <span className="dia-datos">
                <span>{r.cuenta}</span>
                <span className="dia-estado">{estadoDe?.(d.n) ?? r.estado}</span>
              </span>
            </>
          )
          return (
            <li key={d.n}>
              {onElegir ? (
                <button type="button" className={`dia${activo === d.n ? ' is-activo' : ''}`} aria-pressed={activo === d.n} onClick={() => onElegir(d.n)}>
                  {contenido}
                </button>
              ) : (
                <div className="dia">{contenido}</div>
              )}
            </li>
          )
        })}
      </ul>
      <p className="dias-ayuda solo-movil">Desliza para ver los 7 días →</p>
    </div>
  )
}

/** Desayuno · Comida · Cena. */
export function TabsTiempo({ activo, onElegir }: { activo: TiempoComida; onElegir: (t: TiempoComida) => void }) {
  return (
    <div className="tabs" role="group" aria-label="Tiempo de comida">
      {TIEMPOS.map(t => (
        <button key={t.id} type="button" className={activo === t.id ? 'is-activo' : ''} aria-pressed={activo === t.id} onClick={() => onElegir(t.id)}>
          {t.nombre}
        </button>
      ))}
    </div>
  )
}
