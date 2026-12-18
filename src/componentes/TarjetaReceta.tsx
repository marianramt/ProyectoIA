import { CATEGORIAS, PASOS, PRINCIPALES, type Receta } from '../entidades'
import { TEXTO_DIETA, TEXTO_DIFICULTAD, impactoEnLista, plural, type Articulo } from '../estado/semana'
import { FotoPlatillo } from './FotoPlatillo'
import { Icono } from './Icono'
import tiempo from '../assets/tiempo.svg'
import dificultad from '../assets/dificultad.svg'
import personasIcono from '../assets/personas.svg'
import articulosIcono from '../assets/articulos.svg'
import guardarIcono from '../assets/guardar.svg'
import guardadoIcono from '../assets/guardado.svg'
import pasosIcono from '../assets/lista-pasos.svg'
import './TarjetaReceta.css'

type Props = {
  receta: Receta
  personas: number
  lista: Articulo[]
  seleccionada?: boolean
  /** Solo si la tarjeta se puede dejar seleccionada. */
  seleccionable?: boolean
  guardada: boolean
  onGuardar: (r: Receta) => void
  onElegir: (r: Receta) => void
}

/**
 * Receta / Tarjeta. Compacta en escritorio; en móvil añade categoría, porciones,
 * artículos que suma a la lista y número de pasos (Completa).
 */
export function TarjetaReceta({ receta, personas, lista, seleccionada = false, seleccionable = false, guardada, onGuardar, onElegir }: Props) {
  const nuevos = impactoEnLista(receta.id, personas, lista).nuevos.length
  const pasos = PASOS.filter(p => p.receta_id === receta.id).length
  return (
    <>
    <button
      type="button"
      className={`tarjeta-receta${seleccionada ? ' is-seleccionada' : ''}`}
      aria-pressed={seleccionable ? seleccionada : undefined}
      onClick={() => onElegir(receta)}
    >
      <span className="tarjeta-receta-foto" aria-hidden="true">
        <FotoPlatillo receta={receta.id} />
        <span className="chip-dato solo-movil">{CATEGORIAS.find(c => c.id === receta.categoria_id)?.nombre}</span>
      </span>
      <span className="tarjeta-receta-contenido">
        <span className="tarjeta-receta-nombre">{receta.nombre}</span>
        <span className="tarjeta-receta-datos">
          <span><Icono src={tiempo} />{receta.tiempo_total_min} min</span>
          <span><Icono src={dificultad} />{TEXTO_DIFICULTAD[receta.dificultad]}</span>
          <span className="solo-movil"><Icono src={personasIcono} />{personas} porciones</span>
          <span className="solo-movil"><Icono src={articulosIcono} />{nuevos ? `+${plural(nuevos, 'artículo')} a tu lista` : 'Sin compra extra'}</span>
          <span className="solo-movil"><Icono src={pasosIcono} />{plural(pasos, 'paso')}</span>
        </span>
        <span className="tarjeta-receta-principales">{PRINCIPALES[receta.id]}</span>
        <span className="tarjeta-receta-dietas">
          {receta.etiquetas_dieta.map(e => (
            <span key={e} className="chip-dato chip-dato--dieta">{TEXTO_DIETA[e]}</span>
          ))}
        </span>
      </span>
    </button>
    <button type="button" className="tarjeta-receta-guardar" aria-pressed={guardada} aria-label={`Guardar ${receta.nombre} en Colecciones`} title={guardada ? 'Quitar de Colecciones' : 'Guardar en Colecciones'} onClick={() => onGuardar(receta)}>
      <Icono src={guardada ? guardadoIcono : guardarIcono} size={20} />
    </button>
    </>
  )
}

type CuadriculaProps = Omit<Props, 'receta' | 'seleccionada' | 'guardada'> & { recetas: Receta[]; guardadas: string[]; seleccionadaId?: string; carrusel?: boolean }

export function CuadriculaRecetas({ recetas, guardadas, seleccionadaId, carrusel = false, ...resto }: CuadriculaProps) {
  return (
    <ul className={`cuadricula-recetas${carrusel ? ' cuadricula-recetas--carrusel' : ''}`}>
      {recetas.map(r => (
        <li key={r.id}>
          <TarjetaReceta receta={r} guardada={guardadas.includes(r.id)} seleccionada={r.id === seleccionadaId} seleccionable={seleccionadaId !== undefined} {...resto} />
        </li>
      ))}
    </ul>
  )
}
