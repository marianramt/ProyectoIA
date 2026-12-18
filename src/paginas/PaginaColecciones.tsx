import { useState } from 'react'
import { Boton } from '../componentes/Boton'
import { Buscador } from '../componentes/Buscador'
import { Encabezado, EncabezadoSeccion } from '../componentes/Encabezado'
import { EstadoVacio } from '../componentes/EstadoVacio'
import { FotoPlatillo } from '../componentes/FotoPlatillo'
import { Icono } from '../componentes/Icono'
import { GrupoLineas, Panel } from '../componentes/Panel'
import { CuadriculaRecetas } from '../componentes/TarjetaReceta'
import { useEsMovil } from '../componentes/useEsMovil'
import type { Receta } from '../entidades'
import { diaDe, normalizar, partes, plural, type Articulo, type Comidas } from '../estado/semana'
import guardar from '../assets/guardar.svg'
import tiempo from '../assets/tiempo.svg'
import calendario from '../assets/calendario.svg'
import personasIcono from '../assets/personas.svg'
import hoja from '../assets/hoja.svg'
import buscarIcono from '../assets/buscar.svg'
import './PaginaColecciones.css'

type Props = {
  /** De la más reciente a la más antigua. */
  guardadas: Receta[]
  comidas: Comidas | null
  personas: number
  lista: Articulo[]
  hrefReceta: (r: Receta) => string
  onGuardar: (r: Receta) => void
  onPlanear: (nombre: string, recetas: Receta[]) => void
}

/** Pantallas «22 · Colecciones», «22v · vacía» y sus versiones móviles. */
export function PaginaColecciones({ guardadas, comidas, personas, lista, hrefReceta, onGuardar, onPlanear }: Props) {
  const esMovil = useEsMovil()
  const [texto, setTexto] = useState('')
  const [elegidaId, setElegidaId] = useState('favoritas')

  if (!guardadas.length)
    return (
      <div className="pantalla pantalla--columna">
        <Encabezado etiqueta="Colecciones" titulo="Colecciones" detalle="Aún no guardas recetas." />
        <EstadoVacio alto icono={guardar} titulo="Guarda recetas para tenerlas a mano" descripcion="Toca el icono de guardar en cualquier receta y aparecerá aquí. Después puedes planear tu semana con una colección.">
          <Boton conFlecha href="#/recetas">Explorar recetas</Boton>
        </EstadoVacio>
      </div>
    )

  const diaEnPlan = (r: Receta) => {
    const e = Object.entries(comidas ?? {}).find(([, c]) => c.receta === r.id)
    return e ? diaDe(partes(e[0]).dia).corto : null
  }
  const enPlan = guardadas.filter(diaEnPlan).length
  // Se arman solas con las recetas guardadas; las que quedan vacías no se muestran.
  const colecciones = [
    { id: 'favoritas', nombre: 'Favoritas', nota: 'Todas las que guardaste.', icono: calendario, dato: `${enPlan} en tu plan`, recetas: guardadas },
    { id: 'entre-semana', nombre: 'Entre semana', nota: 'Listas en 30 minutos o menos.', icono: tiempo, dato: 'Rápidas', recetas: guardadas.filter(r => r.tiempo_total_min <= 30) },
    { id: 'para-invitados', nombre: 'Para invitados', nota: 'Con más tiempo, para cocinar sin prisa.', icono: personasIcono, dato: 'Con calma', recetas: guardadas.filter(r => r.tiempo_total_min > 30) },
    { id: 'sin-gluten', nombre: 'Sin gluten', nota: 'Todas sin gluten.', icono: hoja, dato: 'Dieta', recetas: guardadas.filter(r => r.etiquetas_dieta.includes('sin_gluten')) },
  ].filter(c => c.recetas.length)

  // Portada: la primera receta de cada colección que no sea ya portada de otra.
  const portadas: Record<string, string> = {}
  for (const c of colecciones) portadas[c.id] = (c.recetas.find(r => !Object.values(portadas).includes(r.id)) ?? c.recetas[0]).id

  const q = normalizar(texto)
  const coincide = (t: string) => normalizar(t).includes(q)
  const visibles = colecciones.filter(c => !q || coincide(c.nombre) || c.recetas.some(r => coincide(r.nombre)))
  const recetas = guardadas.filter(r => !q || coincide(r.nombre))
  const elegida = visibles.find(c => c.id === elegidaId) ?? visibles[0]
  const abrir = (r: Receta) => { window.location.hash = hrefReceta(r).slice(1) }
  const nada = !visibles.length && !recetas.length

  const cabeza = (
    <>
      <Encabezado etiqueta="Colecciones" titulo="Colecciones" detalle="Tus recetas guardadas." />
      <Buscador etiqueta="Busca en tus colecciones" valor={texto} onCambio={setTexto} />
      {nada && (
        <EstadoVacio icono={buscarIcono} titulo={`No encontramos "${texto.trim()}"`} descripcion="Prueba con otro nombre.">
          <Boton variante="suave" onClick={() => setTexto('')}>Borrar búsqueda</Boton>
        </EstadoVacio>
      )}
    </>
  )

  if (esMovil)
    return (
      <div className="pantalla pantalla--columna">
        {cabeza}
        {visibles.map(c => (
          <section key={c.id} className="seccion" aria-label={c.nombre}>
            <EncabezadoSeccion titulo={`${c.nombre} · ${plural(c.recetas.length, 'receta')}`} />
            <CuadriculaRecetas recetas={c.recetas.filter(r => !q || coincide(c.nombre) || coincide(r.nombre))} personas={personas} lista={lista} guardadas={guardadas.map(r => r.id)} onGuardar={onGuardar} onElegir={abrir} />
          </section>
        ))}
      </div>
    )

  const suyasEnPlan = elegida?.recetas.filter(diaEnPlan) ?? []
  const sinPlanear = elegida?.recetas.filter(r => !diaEnPlan(r)) ?? []
  return (
    <div className="pantalla con-panel">
      <div className="columna">
        {cabeza}
        {visibles.length > 0 && (
          <section className="seccion" aria-label="Tus colecciones">
            <EncabezadoSeccion titulo="Tus colecciones" />
            <ul className="colecciones">
              {visibles.map(c => (
                <li key={c.id}>
                  <button type="button" className={`coleccion${c.id === elegida.id ? ' is-seleccionada' : ''}`} aria-pressed={c.id === elegida.id} onClick={() => setElegidaId(c.id)}>
                    <span className="coleccion-foto" aria-hidden="true"><FotoPlatillo receta={portadas[c.id]} /></span>
                    <span className="coleccion-texto">
                      <span>{c.nombre}</span>
                      <span className="coleccion-datos">
                        <span><Icono src={guardar} size={15} />{plural(c.recetas.length, 'receta')}</span>
                        <span><Icono src={c.icono} size={15} />{c.dato}</span>
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}
        {recetas.length > 0 && (
          <section className="seccion" aria-label="Guardadas hace poco">
            <EncabezadoSeccion titulo="Guardadas hace poco" />
            <CuadriculaRecetas recetas={recetas.slice(0, q ? undefined : 4)} personas={personas} lista={lista} guardadas={guardadas.map(r => r.id)} onGuardar={onGuardar} onElegir={abrir} />
          </section>
        )}
      </div>
      {elegida && (
        <Panel
          etiqueta="Colección seleccionada"
          titulo={elegida.nombre}
          datos={`${plural(elegida.recetas.length, 'receta')} · ${suyasEnPlan.length} ya ${suyasEnPlan.length === 1 ? 'está' : 'están'} en tu plan`}
          nota={elegida.nota}
          acciones={<Boton variante="destacado" onClick={() => onPlanear(elegida.nombre, sinPlanear)}>Planear con {elegida.nombre}</Boton>}
        >
          <GrupoLineas titulo="En tu plan" lineas={suyasEnPlan.map(r => ({ texto: r.nombre, dato: diaEnPlan(r)! }))} />
          <GrupoLineas titulo="Sin planear" lineas={sinPlanear.map(r => ({ texto: r.nombre, dato: `${r.tiempo_total_min} min` }))} />
        </Panel>
      )}
    </div>
  )
}
