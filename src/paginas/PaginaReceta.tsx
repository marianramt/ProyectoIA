import { useState } from 'react'
import type { Miga } from '../componentes/Breadcrumb'
import { Boton } from '../componentes/Boton'
import { Cifras } from '../componentes/Cifras'
import { Encabezado, EncabezadoSeccion } from '../componentes/Encabezado'
import { Icono } from '../componentes/Icono'
import { GrupoLineas, Panel } from '../componentes/Panel'
import { useEsMovil } from '../componentes/useEsMovil'
import { PASOS, type Receta } from '../entidades'
import { formatoReceta, ingredientesDe, plural } from '../estado/semana'
import guardarIcono from '../assets/guardar.svg'
import palomita from '../assets/palomita.svg'
import repetir from '../assets/repetir.svg'
import './PaginaReceta.css'

type Props = {
  receta: Receta
  porciones: number
  migas: Miga[]
  /** Cuando la receta es parte del plan: «Hoy a la comida», «Jueves 10 · Comida». */
  momento?: { corto: string; largo: string; esHoy: boolean }
  tieneTodo: boolean
  guardada: boolean
  cocinada: boolean
  onGuardar: () => void
  onTerminar?: () => void
  hrefCambiar?: string
  onAgregar?: () => void
}

/** Pantallas «18 · Receta» y «19 · Receta · móvil». */
export function PaginaReceta({ receta, porciones, migas, momento, tieneTodo, guardada, cocinada, onGuardar, onTerminar, hrefCambiar, onAgregar }: Props) {
  const esMovil = useEsMovil()
  const pasos = PASOS.filter(p => p.receta_id === receta.id)
  /** null = sin empezar; pasos.length = terminada. */
  const [actual, setActual] = useState<number | null>(cocinada ? pasos.length : null)
  const terminada = actual !== null && actual >= pasos.length
  const avanzar = () => {
    const sig = actual === null ? 0 : actual + 1
    setActual(sig)
    if (sig >= pasos.length) onTerminar?.()
  }
  const accion = terminada ? 'Volver a empezar' : actual === null ? 'Empezar a cocinar' : actual === pasos.length - 1 ? 'Terminar' : 'Siguiente paso'
  const lineas = ingredientesDe(receta.id).map(i => ({ texto: i.ingrediente.nombre, dato: formatoReceta((i.cantidad * porciones) / receta.porciones_base, i.unidad) }))

  const panel = (
    <Panel
      className="panel-receta"
      etiqueta={esMovil ? undefined : momento?.esHoy ? 'Receta de hoy' : 'Receta'}
      titulo="Ingredientes"
      datos={esMovil ? undefined : `${momento ? `${momento.largo} · ` : ''}${plural(porciones, 'persona')}`}
      nota={esMovil ? `Para ${plural(porciones, 'persona')}${tieneTodo ? ' · ya tienes todo en tu cocina' : ''}` : tieneTodo ? 'Ya tienes todo en tu cocina.' : undefined}
      acciones={
        <>
          <Boton variante="destacado" onClick={() => (terminada ? setActual(0) : avanzar())}>{accion}</Boton>
          {!esMovil && hrefCambiar && <Boton variante="inverso" href={hrefCambiar}>Cambiar este platillo</Boton>}
          {onAgregar && <Boton variante="inverso" onClick={onAgregar}>Agregar al plan</Boton>}
        </>
      }
    >
      <GrupoLineas titulo={esMovil ? undefined : `Para ${plural(porciones, 'persona')}`} lineas={lineas} />
    </Panel>
  )

  return (
    <div className="pantalla con-panel">
      <div className="columna">
        <Encabezado
          migas={migas}
          etiqueta={momento ? 'Paso 3 de 3 · Cocina' : 'Recetas'}
          titulo={receta.nombre}
          detalle={momento ? `${momento.corto}.` : 'Ingredientes y pasos.'}
          detalleMovil={`${momento ? `${momento.corto} · ` : ''}${receta.tiempo_total_min} min`}
        >
          <Boton variante="suave" icono={guardarIcono} aria-pressed={guardada} onClick={onGuardar}>{guardada ? 'Guardada' : 'Guardar receta'}</Boton>
        </Encabezado>
        {esMovil ? panel : (
          <Cifras cifras={[{ valor: `${receta.tiempo_total_min} min`, texto: 'Tiempo total' }, { valor: String(pasos.length), texto: 'Pasos' }, { valor: String(porciones), texto: 'Porciones' }]} />
        )}
        <section className="seccion" aria-label="Pasos">
          <EncabezadoSeccion titulo="Pasos" />
          <ol className="pasos-receta">
            {pasos.map((p, i) => {
              const hecho = actual !== null && i < actual
              const esActual = i === actual
              return (
                <li key={p.orden} className={hecho ? 'is-hecho' : esActual ? 'is-actual' : ''} aria-current={esActual ? 'step' : undefined}>
                  <span className="paso-indicador">
                    {hecho ? <><Icono src={palomita} size={24} /><span className="solo-lectores">Hecho</span></> : p.orden}
                  </span>
                  <div>
                    <p className="paso-titulo"><span>{p.titulo}</span><span>{p.duracion_min} min</span></p>
                    <p className="paso-descripcion">{p.descripcion}</p>
                    <p className="paso-etiquetas">
                      <span className="chip-dato">Preparación</span>
                      {p.escala_con_porciones && <span className="chip-dato chip-escala"><Icono src={repetir} size={12} />Escala con porciones</span>}
                    </p>
                  </div>
                </li>
              )
            })}
          </ol>
        </section>
        {esMovil && hrefCambiar && <Boton variante="suave" href={hrefCambiar}>Cambiar este platillo</Boton>}
      </div>
      {!esMovil && panel}
    </div>
  )
}
