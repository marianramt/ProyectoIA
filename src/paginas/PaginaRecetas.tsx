import { useState } from 'react'
import { Boton } from '../componentes/Boton'
import { Encabezado } from '../componentes/Encabezado'
import { ExploradorRecetas } from '../componentes/ExploradorRecetas'
import { GrupoLineas, Panel } from '../componentes/Panel'
import { useEsMovil } from '../componentes/useEsMovil'
import { PARECIDAS_A_ENCHILADAS, SUGERENCIAS, type Receta } from '../entidades'
import { TEXTO_DIFICULTAD, impactoEnLista, plural, type Articulo } from '../estado/semana'

type Props = { recetas: Receta[]; personas: number; lista: Articulo[]; guardadas: string[]; onGuardar: (r: Receta) => void; hrefReceta: (r: Receta) => string; onAgregar: (r: Receta) => void }

/** Pantallas «20 · Recetas», «20b · sin resultados» y sus versiones móviles. */
export function PaginaRecetas({ recetas, personas, lista, guardadas, onGuardar, hrefReceta, onAgregar }: Props) {
  const esMovil = useEsMovil()
  const deLista = (ids: string[]) => ids.map(id => recetas.find(r => r.id === id)).filter((r): r is Receta => !!r)
  const [elegida, setElegida] = useState<Receta | undefined>(() => recetas.find(r => r.id === SUGERENCIAS[0]) ?? recetas[0])

  const panel = (r: Receta) => {
    const { enLista, nuevos } = impactoEnLista(r.id, personas, lista)
    return (
      <Panel
        etiqueta="Receta seleccionada"
        titulo={r.nombre}
        datos={`${r.tiempo_total_min} min · ${TEXTO_DIFICULTAD[r.dificultad]} · para ${plural(personas, 'persona')}`}
        nota={nuevos.length ? `Si la agregas, suma ${plural(nuevos.length, 'artículo')} ${nuevos.length === 1 ? 'nuevo' : 'nuevos'} a tu lista.` : 'Si la agregas, no suma artículos nuevos a tu lista.'}
        acciones={
          <>
            <Boton variante="destacado" onClick={() => onAgregar(r)}>Agregar al plan</Boton>
            <Boton variante="inverso" className="boton--sin-borde" href={hrefReceta(r)}>Ver la receta</Boton>
          </>
        }
      >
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
      guardadas={guardadas}
      onGuardar={onGuardar}
      sugeridas={{ titulo: lista.length ? 'Con tu lista' : 'Fáciles para empezar', recetas: deLista(SUGERENCIAS).slice(0, 4) }}
      parecidas={{ titulo: 'Parecidas a enchiladas', recetas: deLista(PARECIDAS_A_ENCHILADAS) }}
      seleccionadaId={esMovil ? undefined : elegida?.id}
      onElegir={r => { if (esMovil) window.location.hash = hrefReceta(r).slice(1); else setElegida(r) }}
      encabezado={sin => <Encabezado etiqueta="Recetas" titulo="Recetas" detalle={`${sin ?? 'Busca o filtra'}.`} />}
      panel={!esMovil && elegida ? panel(elegida) : undefined}
    />
  )
}
