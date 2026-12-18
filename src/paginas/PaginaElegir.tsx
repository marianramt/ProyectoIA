import { useState } from 'react'
import { Boton } from '../componentes/Boton'
import { Encabezado } from '../componentes/Encabezado'
import { ExploradorRecetas } from '../componentes/ExploradorRecetas'
import { GrupoLineas, Panel } from '../componentes/Panel'
import { SelectorCantidad } from '../componentes/SelectorCantidad'
import { useEsMovil } from '../componentes/useEsMovil'
import { SUGERENCIAS, recetaPorId, type Receta, type TiempoComida } from '../entidades'
import { clave, diaDe, impactoEnLista, plural, textoTiempo, type Articulo, type Comidas } from '../estado/semana'
import './PaginaElegir.css'

export type Eleccion = { receta: Receta; porciones: number; doble: boolean }

type Props = {
  dia: number
  tiempo: TiempoComida
  recetaInicial?: string
  comidas: Comidas | null
  personas: number
  lista: Articulo[]
  recetas: Receta[]
  onAgregar: (e: Eleccion) => void
}

/** Pantallas «03 · Elegir platillo», «03v · lunes» y sus versiones móviles. */
export function PaginaElegir({ dia, tiempo, recetaInicial, comidas, personas, lista, recetas, onAgregar }: Props) {
  const esMovil = useEsMovil()
  const [elegida, setElegida] = useState(() => recetas.find(r => r.id === recetaInicial) ?? recetas.find(r => r.id === SUGERENCIAS[0]) ?? recetas[0])
  const [porciones, setPorciones] = useState(personas)
  const [doble, setDoble] = useState(false)
  const d = diaDe(dia)
  const titulo = `${textoTiempo(tiempo)} del ${d.nombre}`
  const siguiente = dia < 7 ? diaDe(dia + 1) : null
  const ocupada = siguiente && comidas?.[clave(siguiente.n, 'comida')]?.receta
  const conLista = lista.length > 0

  const panel = () => {
    const { enLista, nuevos } = impactoEnLista(elegida.id, porciones, lista, doble)
    return (
      <Panel
        etiqueta="Platillo para tu semana"
        titulo={elegida.nombre}
        datos={`${d.nombre[0].toUpperCase()}${d.nombre.slice(1)} ${d.fecha} · ${textoTiempo(tiempo)}`}
        acciones={<Boton variante="destacado" onClick={() => onAgregar({ receta: elegida, porciones, doble })}>Agregar al plan</Boton>}
      >
        <SelectorCantidad etiqueta="Porciones" valor={porciones} onCambio={setPorciones} />
        <p className="panel-ayuda">Solo para esta comida. El resto de la semana sigue en {plural(personas, 'persona')}.</p>
        {siguiente && (
          <label className="interruptor-fila">
            <span>
              <span>Cocinar doble</span>
              <span className="panel-ayuda">
                Si lo activas, sobra para la comida del {siguiente.nombre}.{ocupada ? ` Reemplaza a ${recetaPorId(ocupada)?.nombre}.` : ''}
              </span>
            </span>
            <input type="checkbox" role="switch" checked={doble} onChange={e => setDoble(e.target.checked)} />
          </label>
        )}
        <p className="panel-nota">{nuevos.length ? `Suma ${plural(nuevos.length, 'artículo')}${conLista ? (nuevos.length === 1 ? ' nuevo' : ' nuevos') : ''} a tu lista.` : 'No suma artículos nuevos a tu lista.'}</p>
        <GrupoLineas titulo="Ya en tu lista · compras un poco más" lineas={enLista} />
        <GrupoLineas titulo="Nuevo en tu lista" lineas={nuevos} />
      </Panel>
    )
  }

  return (
    <ExploradorRecetas
      recetas={recetas}
      personas={personas}
      lista={lista}
      tituloSugeridas={conLista ? 'Con tu lista' : 'Fáciles para empezar'}
      seleccionadaId={esMovil ? undefined : elegida?.id}
      // En móvil no hay panel: tocar la receta la agrega, con «Deshacer» en el aviso.
      onElegir={r => (esMovil ? onAgregar({ receta: r, porciones: personas, doble: false }) : setElegida(r))}
      encabezado={sin => (
        <Encabezado migas={[{ texto: 'Plan semanal', href: '#/plan-semanal/planear' }, { texto: titulo }]} etiqueta="Paso 1 de 3 · Planea" titulo={titulo} detalle={`${sin ?? 'Elige un platillo'}.`} />
      )}
      panel={!esMovil && elegida ? panel() : undefined}
    />
  )
}
