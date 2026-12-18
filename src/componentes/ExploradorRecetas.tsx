import { useId, useState, type ReactNode } from 'react'
import { type Receta } from '../entidades'
import { FILTROS, buscarRecetas, plural, type Articulo, type Filtro } from '../estado/semana'
import { Boton } from './Boton'
import { EncabezadoSeccion } from './Encabezado'
import { EstadoVacio } from './EstadoVacio'
import { Buscador } from './Buscador'
import { CuadriculaRecetas } from './TarjetaReceta'
import ajustes from '../assets/ajustes.svg'
import buscarIcono from '../assets/buscar.svg'
import './ExploradorRecetas.css'

type Grupo = { titulo: string; recetas: Receta[] }

type Props = {
  /** Recetas que van con el perfil. */
  recetas: Receta[]
  personas: number
  lista: Articulo[]
  sugeridas: Grupo
  parecidas?: Grupo
  /** Primero las sugerencias; buscar y filtrar aparece al pedirlo. */
  plegado?: boolean
  seleccionadaId?: string
  guardadas: string[]
  onGuardar: (r: Receta) => void
  onElegir: (r: Receta) => void
  /** El encabezado cambia cuando no hay resultados. */
  encabezado: (sinResultados: string | null) => ReactNode
  panel?: ReactNode
}

/** Buscar, filtrar y elegir una receta: lo comparten «Elegir platillo» y «Recetas». */
export function ExploradorRecetas({ recetas, personas, lista, sugeridas, parecidas, plegado = false, seleccionadaId, guardadas, onGuardar, onElegir, encabezado, panel }: Props) {
  const [texto, setTexto] = useState('')
  const [filtros, setFiltros] = useState<Filtro[]>([])
  const [verTodas, setVerTodas] = useState(false)
  const [buscando, setBuscando] = useState(!plegado)
  const uid = useId()

  const activo = verTodas || texto.trim() !== '' || filtros.length > 0
  const resultados = buscarRecetas(recetas, texto, filtros, lista)
  const vacio = activo && resultados.length === 0
  const alternar = (f: Filtro) => setFiltros(fs => (fs.includes(f) ? fs.filter(x => x !== f) : [...fs, f]))
  const limpiar = () => { setFiltros([]); setTexto(''); setVerTodas(false) }

  // Sin resultados: propone quitar el filtro que más recetas devuelve.
  const mejor = filtros
    .map(f => ({ f, n: buscarRecetas(recetas, texto, filtros.filter(x => x !== f), lista).length }))
    .sort((a, b) => b.n - a.n)[0]
  const nombre = (f: Filtro) => FILTROS.find(x => x.id === f)!.texto
  const verTodo = plegado ? undefined : <button type="button" className="enlace-texto" onClick={() => setVerTodas(true)}>Ver todo</button>
  const tarjetas = { personas, lista, seleccionadaId, guardadas, onGuardar, onElegir }

  const controles = (
    <>
      <Buscador etiqueta="Busca una receta o un ingrediente" valor={texto} onCambio={setTexto} />
      <div className="chips" role="group" aria-label="Filtros">
        <button type="button" className={`chip${filtros.length === 0 ? ' is-activo' : ''}`} aria-pressed={filtros.length === 0} onClick={() => setFiltros([])}>Todas</button>
        {FILTROS.map(f => (
          <button key={f.id} type="button" className={`chip${filtros.includes(f.id) ? ' is-activo' : ''}`} aria-pressed={filtros.includes(f.id)} onClick={() => alternar(f.id)}>
            {f.texto}
          </button>
        ))}
      </div>
    </>
  )

  return (
    <div className={`pantalla${vacio || !panel ? '' : ' con-panel'}${plegado ? ' con-plegado' : ''}`}>
      <div className="columna">
        {encabezado(vacio ? (filtros.length ? `Sin resultados con ${plural(filtros.length, 'filtro')}` : 'Sin resultados') : null)}
        {buscando && controles}
        <p className="solo-lectores" role="status">{activo ? plural(resultados.length, 'receta') : ''}</p>
        {vacio ? (
          filtros.length ? (
            <EstadoVacio
              icono={ajustes}
              titulo={filtros.length === 1 ? 'No hay recetas con ese filtro' : `No hay recetas con esos ${filtros.length} filtros`}
              descripcion={mejor.n ? `Quita uno para ver más opciones. Sin "${nombre(mejor.f)}" hay ${plural(mejor.n, 'receta')}.` : 'Quita los filtros para ver más opciones.'}
            >
              {mejor.n > 0 && <Boton conFlecha onClick={() => alternar(mejor.f)}>{`Quitar "${nombre(mejor.f)}"`}</Boton>}
              <Boton variante="suave" onClick={limpiar}>Quitar todos los filtros</Boton>
            </EstadoVacio>
          ) : (
            <EstadoVacio icono={buscarIcono} titulo={`No encontramos "${texto.trim()}"`} descripcion="Prueba con otro nombre o con un ingrediente.">
              <Boton variante="suave" onClick={limpiar}>Borrar búsqueda</Boton>
            </EstadoVacio>
          )
        ) : activo ? (
          <section className="seccion" aria-labelledby={`${uid}-r`}>
            <EncabezadoSeccion
              id={`${uid}-r`}
              titulo={plural(resultados.length, 'receta')}
              accion={<button type="button" className="enlace-texto" onClick={limpiar}>Ver sugerencias</button>}
            />
            <CuadriculaRecetas recetas={resultados} {...tarjetas} />
          </section>
        ) : (
          <>
            {sugeridas.recetas.length > 0 && (
              <section className="seccion" aria-labelledby={`${uid}-s`}>
                <EncabezadoSeccion id={`${uid}-s`} titulo={sugeridas.titulo} accion={verTodo} />
                <CuadriculaRecetas recetas={sugeridas.recetas} {...tarjetas} />
              </section>
            )}
            {!!parecidas?.recetas.length && (
              <section className="seccion" aria-labelledby={`${uid}-p`}>
                <EncabezadoSeccion id={`${uid}-p`} titulo={parecidas.titulo} accion={verTodo} />
                <CuadriculaRecetas recetas={parecidas.recetas} {...tarjetas} />
              </section>
            )}
            {!buscando && <div className="centrado"><Boton variante="suave" icono={buscarIcono} onClick={() => setBuscando(true)}>Buscar otra receta</Boton></div>}
            {!sugeridas.recetas.length && !parecidas?.recetas.length && (
              <EstadoVacio icono={ajustes} titulo="No hay sugerencias con tus preferencias" descripcion="Revisa tus preferencias o mira todas las recetas que sí van contigo.">
                <Boton href="#/perfil" conFlecha>Revisar preferencias</Boton>
              </EstadoVacio>
            )}
          </>
        )}
      </div>
      {!vacio && panel}
    </div>
  )
}
