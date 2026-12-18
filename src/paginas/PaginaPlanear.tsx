import { useState } from 'react'
import { Banner } from '../componentes/Banner'
import { Boton } from '../componentes/Boton'
import { Encabezado, EncabezadoSeccion } from '../componentes/Encabezado'
import { EstadoVacio } from '../componentes/EstadoVacio'
import { ListaPlatillos } from '../componentes/FilaPlatillo'
import { BarraResumen, DiasSemana, Progreso, TabsTiempo } from '../componentes/Semana'
import { CuadriculaRecetas } from '../componentes/TarjetaReceta'
import { SUGERENCIAS, recetaPorId, type Receta, type TiempoComida } from '../entidades'
import { clave, comidasDelDia, conArticulo, diaDe, diaPorPlanear, partes, plural, primerHueco, resumenDia, resumenPlan, type Articulo, type Comidas } from '../estado/semana'
import check from '../assets/check-circulo.svg'

type Props = {
  comidas: Comidas | null
  personas: number
  lista: Articulo[]
  recetas: Receta[]
  onPersonas: (n: number) => void
  onCompletar: () => void
  onComerFuera: () => void
  hrefElegir: (dia: number, tiempo: TiempoComida, receta?: Receta) => string
}

/** Por debajo de este número de comidas la acción principal es completar la semana. */
const POCAS_COMIDAS = 8

/** Pantallas 02, 02b, 02c, 02v y 02v2 (y sus versiones móviles): un solo plan, según cuánto falte. */
export function PaginaPlanear({ comidas, personas, lista, recetas, onPersonas, onCompletar, onComerFuera, hrefElegir }: Props) {
  const [dia, setDia] = useState<number>(() => diaPorPlanear(comidas))
  const [tiempo, setTiempo] = useState<TiempoComida>(() => primerHueco(comidas, diaPorPlanear(comidas)))
  const [ajustando, setAjustando] = useState(false)

  const plan = resumenPlan(comidas)
  const lleno = plan.faltan.length === 0
  const listo = lleno && !ajustando
  const vacio = plan.planeadas === 0
  const faltanCenas = plan.faltan.length > 0 && plan.faltan.every(c => c.endsWith('cena'))
  const textoFaltan = faltanCenas ? plural(plan.faltan.length, 'cena') : plural(plan.faltan.length, 'comida')
  const siguiente = diaDe(diaPorPlanear(comidas))
  const diaLibre = resumenDia(comidas, siguiente.n).faltan.length === 3
  const articulos = plural(lista.length, 'artículo')

  const [titulo, detalle] = listo
    ? ['Tu semana está lista', plan.fuera ? `${plan.enCasa} en casa, ${plan.fuera} fuera.` : `${plan.enCasa} comidas en casa.`]
    : lleno
      ? ['Tu semana', 'Ajusta lo que quieras.']
      : vacio
        ? ['Arma tu menú', 'Empieza por el lunes.']
        : plan.planeadas < POCAS_COMIDAS
          ? ['Tu menú', `Sigue con el ${siguiente.nombre}.`]
          : ['Tu semana', diaLibre ? `Falta el ${siguiente.nombre}.` : `${plan.faltan.length === 1 ? 'Falta' : 'Faltan'} ${textoFaltan}.`]

  const elegirDia = (d: number) => {
    setDia(d)
    setTiempo(primerHueco(comidas, d))
  }

  const encabezado = (
    <Encabezado
      etiqueta="Paso 1 de 3 · Planea"
      titulo={titulo}
      detalle={detalle}
      detalleMovil={listo ? `${plan.enCasa} en casa · ${plan.fuera} fuera · ${articulos}` : `${detalle.replace(/\.$/, '')} · ${plan.planeadas} de ${plan.total} comidas`}
    />
  )
  const completar = !vacio && plan.planeadas < POCAS_COMIDAS
  const accion = (movil: boolean) =>
    vacio ? null : completar ? (
      <Boton variante={movil ? 'principal' : 'destacado'} conFlecha onClick={onCompletar}>Completar mi semana</Boton>
    ) : (
      <Boton variante={movil ? 'principal' : 'destacado'} conFlecha href="#/lista-super">Ver lista del súper</Boton>
    )

  if (listo)
    return (
      <div className="pantalla pantalla--columna">
        {encabezado}
        <Progreso texto={`${plan.total} de ${plan.total} · ${plan.enCasa} en casa y ${plan.fuera} fuera de casa`} valor={plan.total} total={plan.total} />
        <BarraResumen detalle={`${articulos} en tu lista`} personas={personas} onPersonas={onPersonas} />
        <div className="solo-escritorio"><DiasSemana comidas={comidas} /></div>
        <EstadoVacio icono={check} titulo="Ya sabes qué comer toda la semana" descripcion={`Tu lista tiene ${articulos} ordenados por sección del súper. Puedes ajustar el plan cuando quieras.`}>
          <Boton conFlecha href="#/lista-super" className="solo-escritorio">Ver lista del súper</Boton>
          <Boton variante="suave" onClick={() => setAjustando(true)}>Ajustar plan</Boton>
        </EstadoVacio>
        <Banner mensaje="¿Alguien en casa evita algún alimento? Dinos y ajustamos tus sugerencias." accion="Agregar preferencias" href="#/perfil" />
        <div className="accion-fija">{accion(true)}</div>
      </div>
    )

  const d = diaDe(dia)
  const actual = comidas?.[clave(dia, tiempo)]
  const nombreActual = actual?.receta ? recetaPorId(actual.receta)?.nombre : null
  const sugerencias = SUGERENCIAS.map(id => recetas.find(r => r.id === id)).filter((r): r is Receta => !!r && r.id !== actual?.receta)
  const delDia = comidasDelDia(comidas, dia).flatMap(c => (c.comida ? [{ ...partes(c.clave), clave: c.clave, comida: c.comida, href: hrefElegir(dia, c.tiempo) }] : []))
  const queElegir = `${conArticulo(tiempo)} del ${d.nombre}`

  return (
    <div className="pantalla pantalla--columna">
      {encabezado}
      <Progreso texto={`${plan.planeadas} de ${plan.total} comidas planeadas${vacio ? ' · empieza por el lunes' : ''}`} valor={plan.planeadas} total={plan.total} />
      <BarraResumen detalle={vacio ? 'Tu lista se arma sola al elegir platillos' : completar ? `${articulos} por ahora` : `${articulos} en tu lista`} personas={personas} onPersonas={onPersonas}>
        {accion(false)}
      </BarraResumen>
      {!lleno && !vacio && !completar && !diaLibre && (
        <Banner
          mensaje={`Te ${plan.faltan.length === 1 ? 'falta' : 'faltan'} ${textoFaltan}. ¿Las vas a cocinar o comes fuera?`}
          accion={faltanCenas ? 'No cocino esas cenas' : 'No cocino esas comidas'}
          onAccion={onComerFuera}
        />
      )}
      <DiasSemana comidas={comidas} activo={dia} onElegir={elegirDia} />
      <div className="solo-escritorio"><TabsTiempo activo={tiempo} onElegir={setTiempo} /></div>
      {delDia.length > 0 && (
        <section className="seccion seccion-dia" aria-label={`Platillos del ${d.nombre} ${d.fecha}`}>
          <EncabezadoSeccion titulo={`${d.nombre[0].toUpperCase()}${d.nombre.slice(1)} ${d.fecha}`} />
          <ListaPlatillos filas={delDia} />
        </section>
      )}
      <p className="texto-ayuda">
        {nombreActual ? `Ya elegiste ${nombreActual} para ${queElegir} ${d.fecha}. Toca otra receta para cambiarla.` : actual ? `Comes fuera en ${queElegir} ${d.fecha}. Elige una receta si prefieres cocinar.` : `Elige ${queElegir} ${d.fecha}.`}
      </p>
      <CuadriculaRecetas carrusel recetas={sugerencias} personas={personas} lista={lista} onElegir={r => { window.location.hash = hrefElegir(dia, tiempo, r).slice(1) }} />
      {!sugerencias.length && <p className="texto-ayuda">No hay sugerencias con tus preferencias. <a href={hrefElegir(dia, tiempo)}>Busca otra receta</a>.</p>}
      {!vacio && <div className="accion-fija">{accion(true)}</div>}
    </div>
  )
}
