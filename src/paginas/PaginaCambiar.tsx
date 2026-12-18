import { useState } from 'react'
import { Boton } from '../componentes/Boton'
import { Encabezado, EncabezadoSeccion } from '../componentes/Encabezado'
import { EstadoVacio } from '../componentes/EstadoVacio'
import { GrupoLineas, Panel } from '../componentes/Panel'
import { DiasSemana, TabsTiempo } from '../componentes/Semana'
import { CuadriculaRecetas } from '../componentes/TarjetaReceta'
import { useEsMovil } from '../componentes/useEsMovil'
import { RECETAS, SEMANA, recetaPorId, type Receta, type TiempoComida } from '../entidades'
import { clave, diaDe, formatoCompra, ingredientesDe, plural, textoTiempo, yaLoTienes, type Articulo, type Comidas } from '../estado/semana'
import calendario from '../assets/calendario.svg'

type Props = {
  dia: number
  tiempo: TiempoComida
  comidas: Comidas
  personas: number
  /** Lo que ya se compró. */
  lista: Articulo[]
  recetas: Receta[]
  onMover: (dia: number, tiempo: TiempoComida) => void
  onCambiar: (clave: string, nueva: Receta) => void
}

/** Pantallas «07 · Cambiar platillo · semana en curso» y «16 · móvil» (S1-01-02). */
export function PaginaCambiar({ dia, tiempo, comidas, personas, lista, recetas, onMover, onCambiar }: Props) {
  const esMovil = useEsMovil()
  const [verMas, setVerMas] = useState(false)
  const [elegidaId, setElegidaId] = useState<string | null>(null)
  const c = clave(dia, tiempo)
  const actual = comidas[c]?.receta ? recetaPorId(comidas[c].receta!) : undefined
  const d = diaDe(dia)

  const tiene = (id: string) => lista.some(a => a.ingrediente.id === id)
  const faltantes = (r: Receta) => ingredientesDe(r.id).filter(i => !tiene(i.ingrediente_id)).length
  const categoria = (r: Receta) => (r.categoria_id === 'desayunos') === (tiempo === 'desayuno')
  const opciones = RECETAS.filter(r => recetas.includes(r) && r.id !== actual?.id && categoria(r))
    .sort((a, b) => faltantes(a) - faltantes(b) || Number(b.id === 'caldo-tlalpeno') - Number(a.id === 'caldo-tlalpeno'))
  const visibles = opciones.slice(0, verMas ? 12 : esMovil ? 2 : 4)
  const elegida = opciones.find(r => r.id === elegidaId) ?? opciones[0]

  const usa = elegida ? ingredientesDe(elegida.id).map(i => ({
    texto: i.ingrediente.nombre,
    dato: tiene(i.ingrediente_id) ? yaLoTienes(i.ingrediente_id) : `Compra ${formatoCompra((i.cantidad * personas) / 4, i.unidad)}`,
  })) : []
  const otros = new Set(Object.entries(comidas).filter(([k, v]) => k !== c && v.receta).flatMap(([, v]) => ingredientesDe(v.receta!).map(i => i.ingrediente_id)))
  if (elegida) ingredientesDe(elegida.id).forEach(i => otros.add(i.ingrediente_id))
  const sobran = actual ? ingredientesDe(actual.id).filter(i => !otros.has(i.ingrediente_id)).map(i => ({
    texto: i.ingrediente.nombre,
    dato: i.ingrediente.seccion_id === 'carnes' ? 'Congélala' : 'Se guarda',
  })) : []
  const porComprar = elegida ? faltantes(elegida) : 0

  return (
    <div className={`pantalla${actual ? ' con-panel' : ''}`}>
      <div className="columna">
        <Encabezado
          migas={[{ texto: 'Inicio', href: '#/inicio' }, { texto: 'Cambiar platillo' }]}
          etiqueta="Semana en curso"
          titulo={`Cambia el ${d.nombre}`}
          detalle={porComprar ? 'Con una compra pequeña.' : 'Sin volver al súper.'}
          detalleMovil={`${textoTiempo(tiempo)}${actual ? `: ${actual.nombre}` : ''}. Usan lo que compraste el ${SEMANA.diaCompra}.`}
        />
        <DiasSemana comidas={comidas} activo={dia} onElegir={n => { setElegidaId(null); onMover(n, tiempo) }} estadoDe={n => (n === SEMANA.hoy ? 'Hoy' : undefined)} />
        <TabsTiempo activo={tiempo} onElegir={t => { setElegidaId(null); onMover(dia, t) }} />
        {actual ? (
          <>
            <p className="texto-ayuda solo-escritorio">Usan lo que compraste el {SEMANA.diaCompra}.</p>
            <section className="seccion" aria-label="Con lo que compraste">
              <EncabezadoSeccion
                titulo="Con lo que compraste"
                accion={opciones.length > visibles.length || verMas ? <button type="button" className="enlace-texto" onClick={() => setVerMas(v => !v)}>{verMas ? 'Ver menos' : 'Ver más'}</button> : undefined}
              />
              <CuadriculaRecetas recetas={visibles} personas={personas} lista={lista} seleccionadaId={elegida?.id ?? ''} onElegir={r => setElegidaId(r.id)} />
            </section>
          </>
        ) : (
          <EstadoVacio icono={calendario} titulo="Aquí no hay nada que cambiar" descripcion={`Todavía no eliges ${tiempo === 'desayuno' ? 'el desayuno' : `la ${tiempo}`} del ${d.nombre}.`}>
            <Boton conFlecha href={`#/plan-semanal/elegir/${dia}/${tiempo}`}>Elegir platillo</Boton>
          </EstadoVacio>
        )}
      </div>
      {actual && elegida && (
        <Panel
          etiqueta="Cambio de platillo"
          titulo={`Cambiar ${actual.nombre}`}
          datos={`${d.nombre[0].toUpperCase()}${d.nombre.slice(1)} ${d.fecha} · ${textoTiempo(tiempo)} · Lista comprada el ${SEMANA.diaCompra}`}
          nota={porComprar ? `${elegida.nombre} necesita ${plural(porComprar, 'artículo')} más.` : `${elegida.nombre} usa lo que ya compraste.`}
          acciones={<Boton variante="destacado" onClick={() => onCambiar(c, elegida)}>Cambiar por {elegida.nombre}</Boton>}
        >
          <GrupoLineas titulo={`${elegida.nombre} usa`} lineas={usa} />
          <GrupoLineas titulo={`Lo que no usarás este ${d.nombre}`} lineas={sobran} />
        </Panel>
      )}
    </div>
  )
}
