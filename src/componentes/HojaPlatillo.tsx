import { useEffect, useRef } from 'react'
import { PRINCIPALES, recetaPorId, type TiempoComida } from '../entidades'
import { TEXTO_DIFICULTAD, diaDe, textoTiempo, type Comida } from '../estado/semana'
import { Boton } from './Boton'
import { BotonIcono } from './BotonIcono'
import { SelectorCantidad } from './SelectorCantidad'
import cerrar from '../assets/cerrar.svg'
import './HojaPlatillo.css'

type Props = {
  clave: string
  dia: number
  semana: number
  tiempo: TiempoComida
  comida: Comida
  personas: number
  onPorciones: (n: number) => void
  onDoble: (si: boolean) => void
  onFuera: () => void
  onCerrar: () => void
}

/** Un platillo del plan: cambiarlo es la acción principal; los ajustes finos quedan aquí, no en la pantalla. */
export function HojaPlatillo({ clave, dia, semana, tiempo, comida, personas, onPorciones, onDoble, onFuera, onCerrar }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current
    if (d && !d.open) d.showModal()
  }, [])
  const receta = recetaPorId(comida.receta!)!
  const d = diaDe(dia, semana)
  return (
    <dialog ref={ref} className="hoja" aria-labelledby="hoja-titulo" onClose={onCerrar} onClick={e => e.target === ref.current && ref.current?.close()}>
      <div className="hoja-cuerpo">
        <div className="hoja-cabeza">
          <div>
            <p className="texto-ayuda">{d.nombre[0].toUpperCase() + d.nombre.slice(1)} {d.fecha} · {textoTiempo(tiempo)}</p>
            <h2 id="hoja-titulo">{receta.nombre}</h2>
          </div>
          <BotonIcono icono={cerrar} aria-label="Cerrar" onClick={() => ref.current?.close()} />
        </div>
        <p className="texto-ayuda">{receta.tiempo_total_min} min · {TEXTO_DIFICULTAD[receta.dificultad]} · {PRINCIPALES[receta.id]}</p>
        {comida.sobras ? (
          <p className="texto-ayuda">Son sobras del día anterior: no suman a tu lista.</p>
        ) : (
          <>
            <SelectorCantidad etiqueta="Porciones" valor={comida.porciones ?? personas} onCambio={onPorciones} />
            {dia < 7 && (
              <label className="interruptor-fila">
                <span>
                  Cocinar doble
                  <small>Sobra para la comida del {diaDe(dia + 1).nombre}.</small>
                </span>
                <input type="checkbox" role="switch" checked={!!comida.doble} onChange={e => onDoble(e.target.checked)} />
              </label>
            )}
          </>
        )}
        <div className="hoja-acciones">
          <Boton conFlecha href={`#/plan-semanal/elegir/${dia}/${tiempo}`}>Cambiar platillo</Boton>
          <Boton variante="suave" onClick={onFuera}>Comeremos fuera</Boton>
          <Boton variante="fantasma" href={`#/inicio/receta/${clave}`}>Ver receta</Boton>
        </div>
      </div>
    </dialog>
  )
}
