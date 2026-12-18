import { useEffect, useRef, useState } from 'react'
import type { Miga } from '../componentes/Breadcrumb'
import { Boton } from '../componentes/Boton'
import { Cifras } from '../componentes/Cifras'
import { Encabezado, EncabezadoSeccion } from '../componentes/Encabezado'
import { Icono } from '../componentes/Icono'
import { LineaDato } from '../componentes/LineaDato'
import { SelectorCantidad } from '../componentes/SelectorCantidad'
import { PASOS, type Receta } from '../entidades'
import { TEXTO_DIFICULTAD, formatoReceta, ingredientesDe, plural, textoBasicos } from '../estado/semana'
import guardarIcono from '../assets/guardar.svg'
import palomita from '../assets/palomita.svg'
import repetir from '../assets/repetir.svg'
import './PaginaReceta.css'

type Props = {
  receta: Receta
  porciones: number
  migas: Miga[]
  /** Cuando la receta es parte del plan: «Hoy a la comida», «Jueves 10». */
  momento?: string
  /** Son sobras del día anterior: las porciones se deciden allá. */
  sobras?: boolean
  tieneTodo: boolean
  guardada: boolean
  cocinada: boolean
  onGuardar: () => void
  onTerminar?: () => void
  /** En el plan, las porciones se guardan y recalculan la lista; en el catálogo solo ajustan esta vista. */
  onPorciones?: (n: number) => void
  hrefCambiar?: string
  onAgregar?: (porciones: number) => void
}

/** Pantallas «18 · Receta» y «19 · Receta · móvil»: datos, ingredientes y pasos, en ese orden. */
export function PaginaReceta({ receta, porciones, migas, momento, sobras, tieneTodo, guardada, cocinada, onGuardar, onTerminar, onPorciones, hrefCambiar, onAgregar }: Props) {
  const basicos = textoBasicos(receta.id)
  const pasos = PASOS.filter(p => p.receta_id === receta.id)
  const [propias, setPropias] = useState(porciones)
  const para = onPorciones ? porciones : propias
  /** null = sin empezar; pasos.length = terminada. */
  const [actual, setActual] = useState<number | null>(cocinada ? pasos.length : null)
  const terminada = actual !== null && actual >= pasos.length
  const lista = useRef<HTMLOListElement>(null)
  const cocinando = useRef(false)
  const irA = (n: number) => {
    cocinando.current = true
    setActual(n)
    if (n >= pasos.length) onTerminar?.()
  }
  // El botón avanza con los pasos: el foco va con él.
  useEffect(() => {
    if (cocinando.current) lista.current?.querySelector<HTMLElement>('.is-actual button')?.focus()
  }, [actual])
  const nota = sobras
    ? `Son sobras del día anterior, para ${plural(para, 'persona')}: no suman a tu lista.`
    : tieneTodo ? 'Ya tienes todo en tu cocina.' : onPorciones ? 'Si cambias las porciones, tu lista del súper también se ajusta.' : undefined

  return (
    <div className="pantalla pantalla--columna pantalla-receta">
      <Encabezado migas={migas} etiqueta={momento ? undefined : 'Recetas'} titulo={receta.nombre} detalle={momento ? `${momento}.` : 'Ingredientes y pasos.'} detalleMovil={momento ?? 'Ingredientes y pasos'}>
        <div className="receta-acciones">
          {hrefCambiar && <Boton variante="suave" icono={repetir} href={hrefCambiar}>Cambiar platillo</Boton>}
          {onAgregar && <Boton onClick={() => onAgregar(para)}>Agregar al plan</Boton>}
          <Boton variante="suave" icono={guardarIcono} aria-pressed={guardada} onClick={onGuardar}>{guardada ? 'Guardada' : 'Guardar receta'}</Boton>
        </div>
      </Encabezado>
      <Cifras cifras={[{ valor: `${receta.tiempo_total_min} min`, texto: 'Tiempo total' }, { valor: TEXTO_DIFICULTAD[receta.dificultad], texto: 'Dificultad' }, { valor: String(pasos.length), texto: 'Pasos' }]} />
      <section className="seccion" aria-label="Ingredientes">
        <div className="receta-ingredientes-cabeza">
          <div>
            <h2 className="encabezado-seccion">Ingredientes</h2>
            {nota && <p className="texto-ayuda">{nota}</p>}
          </div>
          {!sobras && <SelectorCantidad etiqueta="Porciones" valor={para} onCambio={onPorciones ?? setPropias} />}
        </div>
        <ul className="receta-ingredientes">
          {ingredientesDe(receta.id).map(i => (
            <LineaDato key={i.ingrediente_id} texto={i.ingrediente.nombre} dato={formatoReceta((i.cantidad * para) / receta.porciones_base, i.ingrediente)} />
          ))}
        </ul>
        {basicos && <p className="texto-ayuda receta-basicos">Básicos: {basicos}. Revisa si tienes.</p>}
      </section>
      <section className="seccion" aria-label="Pasos">
        <EncabezadoSeccion
          titulo="Pasos"
          accion={actual === null ? <Boton conFlecha onClick={() => irA(0)}>Empezar a cocinar</Boton> : terminada ? <Boton variante="suave" onClick={() => irA(0)}>Volver a empezar</Boton> : undefined}
        />
        <ol ref={lista} className="pasos-receta">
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
                  {esActual && <Boton onClick={() => irA(i + 1)}>{i === pasos.length - 1 ? 'Terminar' : 'Siguiente paso'}</Boton>}
                </div>
              </li>
            )
          })}
        </ol>
      </section>
    </div>
  )
}
