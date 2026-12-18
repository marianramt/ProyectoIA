import { useEffect, useRef } from 'react'
import { DIAS, type TiempoComida } from '../entidades'
import { comidasDelDia, diaDe, type Comidas } from '../estado/semana'
import { TarjetaPlatillo } from './TarjetaPlatillo'

/** Semana / Día × 7: desayuno, comida y cena de cada día. En pantallas angostas se desliza. */
export function TableroSemana({ comidas, tiempos, semana = 0, hoy, onTocar }: { comidas: Comidas | null; tiempos: TiempoComida[]; semana?: number; hoy?: number; onTocar?: (clave: string) => void }) {
  const ref = useRef<HTMLUListElement>(null)
  // Deja hoy a la vista (solo mueve el tablero, no la página).
  useEffect(() => {
    const ul = ref.current
    const li = ul?.children[(hoy ?? 1) - 1] as HTMLElement | undefined
    if (ul && li) ul.scrollLeft = li.offsetLeft - ul.offsetLeft - 3
  }, [hoy])
  return (
    <div>
      <ul ref={ref} className="tablero">
        {DIAS.map(d => (
          <li key={d.n} className={`tablero-dia${d.n === hoy ? ' is-hoy' : ''}`}>
            <h3>{d.corto} {diaDe(d.n, semana).fecha}{d.n === hoy && <span>Hoy</span>}</h3>
            <ul>
              {comidasDelDia(comidas, d.n, tiempos).map(c => (
                <li key={c.clave}><TarjetaPlatillo {...c} tamano="mini" onTocar={onTocar} /></li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
      <p className="dias-ayuda solo-movil">Desliza para ver los 7 días →</p>
    </div>
  )
}
