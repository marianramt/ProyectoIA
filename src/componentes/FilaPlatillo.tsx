import { Icono } from './Icono'
import chevron from '../assets/chevron-derecha.svg'
import { diaDe, textoTiempo, type Comida } from '../estado/semana'
import { recetaPorId, type TiempoComida } from '../entidades'
import './FilaPlatillo.css'

type Fila = { clave: string; dia: number; tiempo: TiempoComida; comida: Comida; href?: string }

/** PlatilloPlan / Fila: día, tiempo de comida, platillo y estado. */
export function ListaPlatillos({ filas }: { filas: Fila[] }) {
  return (
    <ul className="lista-platillos">
      {filas.map(({ clave, dia, tiempo, comida, href }) => {
        const contenido = (
          <>
            <span className="fila-dia">
              <strong>{diaDe(dia).corto}</strong>
              <span>{textoTiempo(tiempo)}</span>
            </span>
            <span className="fila-platillo">
              <span>{comida.receta ? recetaPorId(comida.receta)?.nombre : 'Comes fuera'}</span>
              {comida.receta && (
                <span className={`chip-dato chip-estado${comida.cocinado ? ' is-cocinado' : ''}`}>{comida.cocinado ? 'Cocinado' : 'Pendiente'}</span>
              )}
            </span>
            {href && <Icono src={chevron} size={16} />}
          </>
        )
        return <li key={clave}>{href ? <a className="fila" href={href}>{contenido}</a> : <div className="fila">{contenido}</div>}</li>
      })}
    </ul>
  )
}
