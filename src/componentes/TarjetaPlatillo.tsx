import { recetaPorId, type TiempoComida } from '../entidades'
import { TEXTO_DIFICULTAD, conArticulo, diaDe, partes, textoTiempo, type Comida } from '../estado/semana'
import { FotoPlatillo } from './FotoPlatillo'
import { Icono } from './Icono'
import tiempoIcono from '../assets/tiempo.svg'
import dificultad from '../assets/dificultad.svg'
import repetir from '../assets/repetir.svg'
import sumar from '../assets/sumar.svg'
import './TarjetaPlatillo.css'

type Props = {
  clave: string
  tiempo: TiempoComida
  comida?: Comida
  /** Grande: hoy · Compacta: mañana · Mini: tablero de la semana. */
  tamano?: 'grande' | 'compacta' | 'mini'
  /** Al planear, tocar un platillo abre sus opciones en lugar de la receta. */
  onTocar?: (clave: string) => void
}

/** PlatilloPlan / Tarjeta: una comida del plan con su foto. Si falta, invita a elegirla. */
export function TarjetaPlatillo({ clave, tiempo, comida, tamano = 'grande', onTocar }: Props) {
  const receta = comida?.receta ? recetaPorId(comida.receta) : undefined
  const { dia } = partes(clave)
  const clases = `platillo platillo--${tamano}`

  if (!comida)
    return (
      <a className={`${clases} platillo--vacio`} href={`#/plan-semanal/elegir/${dia}/${tiempo}`} aria-label={`Elegir ${conArticulo(tiempo)} del ${diaDe(dia).nombre}`}>
        <span className="platillo-mas"><Icono src={sumar} size={tamano === 'mini' ? 16 : 20} /></span>
        <span>Elegir {tiempo}</span>
      </a>
    )

  const contenido = (
    <>
      <span className="platillo-foto" aria-hidden="true">
        <FotoPlatillo receta={receta?.id} ancho={tamano === 'grande' ? '600px' : '170px'} />
      </span>
      <span className="platillo-contenido">
        <span className="platillo-tiempo">
          {textoTiempo(tiempo)}
          {comida.cocinado && <span className="platillo-cocinado"> · Cocinado</span>}
        </span>
        <span className="platillo-nombre">{receta?.nombre ?? 'Comes fuera'}</span>
        {receta && tamano !== 'mini' && (
          <span className="platillo-datos">
            <span><Icono src={tiempoIcono} />{receta.tiempo_total_min} min</span>
            <span><Icono src={dificultad} />{TEXTO_DIFICULTAD[receta.dificultad]}</span>
          </span>
        )}
      </span>
    </>
  )
  if (onTocar)
    return receta ? (
      <button type="button" className={clases} onClick={() => onTocar(clave)}>{contenido}</button>
    ) : (
      <a className={clases} href={`#/plan-semanal/elegir/${dia}/${tiempo}`}>{contenido}</a>
    )
  // Dos enlaces hermanos: la tarjeta abre la receta y el botón la cambia por otra.
  return (
    <div className={`platillo-caja platillo-caja--${tamano}`}>
      {receta ? <a className={clases} href={`#/inicio/receta/${clave}`}>{contenido}</a> : <div className={clases}>{contenido}</div>}
      <a className="platillo-cambiar" href={`#/plan-semanal/elegir/${dia}/${tiempo}`} title="Cambiar platillo" aria-label={`Cambiar ${conArticulo(tiempo)} del ${diaDe(dia).nombre}${receta ? `: ${receta.nombre}` : ''}`}>
        <Icono src={repetir} size={tamano === 'mini' ? 14 : 16} />
        {tamano !== 'mini' && <span className="platillo-cambiar-texto">Cambiar</span>}
      </a>
    </div>
  )
}
