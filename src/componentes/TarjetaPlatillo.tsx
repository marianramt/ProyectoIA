import { recetaPorId, type TiempoComida } from '../entidades'
import { TEXTO_DIFICULTAD, conArticulo, diaDe, partes, textoTiempo, type Comida } from '../estado/semana'
import { Icono } from './Icono'
import tiempoIcono from '../assets/tiempo.svg'
import dificultad from '../assets/dificultad.svg'
import sumar from '../assets/sumar.svg'
import './TarjetaPlatillo.css'

type Props = {
  clave: string
  tiempo: TiempoComida
  comida?: Comida
  /** Grande: hoy · Compacta: mañana · Mini: tablero de la semana. */
  tamano?: 'grande' | 'compacta' | 'mini'
}

/** PlatilloPlan / Tarjeta: una comida del plan con su foto. Si falta, invita a elegirla. */
export function TarjetaPlatillo({ clave, tiempo, comida, tamano = 'grande' }: Props) {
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
      <span className="platillo-foto" aria-hidden="true" />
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
  return receta ? <a className={clases} href={`#/inicio/receta/${clave}`}>{contenido}</a> : <div className={clases}>{contenido}</div>
}
