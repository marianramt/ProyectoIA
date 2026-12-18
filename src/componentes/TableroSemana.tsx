import { useEffect, useRef, useState } from 'react'
import { DIAS, recetaPorId, type TiempoComida } from '../entidades'
import { comidasDelDia, desdeDia, diaDe, type Comidas } from '../estado/semana'
import { Icono } from './Icono'
import { TarjetaPlatillo } from './TarjetaPlatillo'
import { useEsMovil } from './useEsMovil'
import chevron from '../assets/chevron-derecha.svg'

type Props = {
  comidas: Comidas | null
  tiempos: TiempoComida[]
  semana?: number
  hoy?: number
  onTocar?: (clave: string) => void
  /** En móvil, los días van uno debajo del otro y se abre uno a la vez. */
  apilado?: boolean
}

/** Semana / Día × 7: desayuno, comida y cena de cada día. Los días que ya pasaron solo aparecen si tenían plan. */
export function TableroSemana({ comidas, tiempos, semana = 0, hoy, onTocar, apilado = false }: Props) {
  const ref = useRef<HTMLUListElement>(null)
  const esMovil = useEsMovil()
  const desde = desdeDia(semana)
  const dias = DIAS.map(d => ({ ...d, fecha: diaDe(d.n, semana).fecha, platillos: comidasDelDia(comidas, d.n, d.n < desde ? [] : tiempos) })).filter(d => d.platillos.length)
  const [abierto, setAbierto] = useState<number | null>(hoy ?? dias[0]?.n ?? null)
  // Deja hoy a la vista (solo mueve el tablero, no la página).
  useEffect(() => {
    const ul = ref.current
    const li = ul?.querySelector<HTMLElement>('.is-hoy') ?? (ul?.firstElementChild as HTMLElement | null | undefined)
    if (ul && li) ul.scrollLeft = li.offsetLeft - ul.offsetLeft - 3
  }, [hoy])

  const tarjetas = (d: (typeof dias)[number]) => (
    <ul>
      {d.platillos.map(c => (
        <li key={c.clave}><TarjetaPlatillo {...c} tamano="mini" onTocar={onTocar} /></li>
      ))}
    </ul>
  )

  if (apilado && esMovil)
    return (
      <ul className="dias">
        {dias.map(d => {
          const es = d.n === abierto
          const puestos = d.platillos.flatMap(c => (c.comida ? [c.comida.receta ? recetaPorId(c.comida.receta)!.nombre : 'Fuera'] : []))
          const faltan = d.platillos.length - puestos.length
          const resumen = puestos.length ? puestos.join(' · ') + (faltan ? ` · ${faltan === 1 ? 'falta' : 'faltan'} ${faltan}` : '') : 'Sin elegir'
          return (
            <li key={d.n} className={`dia${d.n === hoy ? ' is-hoy' : ''}`}>
              <h3>
                <button type="button" aria-expanded={es} onClick={() => setAbierto(es ? null : d.n)}>
                  <span className="dia-texto">
                    <span>{d.corto} {d.fecha}{d.n === hoy && <small>Hoy</small>}</span>
                    {!es && <span className="dia-resumen">{resumen}</span>}
                  </span>
                  <Icono src={chevron} size={20} />
                </button>
              </h3>
              {es && tarjetas(d)}
            </li>
          )
        })}
      </ul>
    )

  return (
    <div>
      <ul ref={ref} className="tablero" style={{ '--dias': dias.length } as React.CSSProperties}>
        {dias.map(d => (
          <li key={d.n} className={`tablero-dia${d.n === hoy ? ' is-hoy' : ''}`}>
            <h3>{d.corto} {d.fecha}{d.n === hoy && <span>Hoy</span>}</h3>
            {tarjetas(d)}
          </li>
        ))}
      </ul>
      {dias.length > 2 && <p className="dias-ayuda solo-movil">Desliza para ver los {dias.length} días →</p>}
    </div>
  )
}
