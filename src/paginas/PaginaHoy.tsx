import { Banner } from '../componentes/Banner'
import { Boton } from '../componentes/Boton'
import { Encabezado, EncabezadoSeccion } from '../componentes/Encabezado'
import { EstadoVacio } from '../componentes/EstadoVacio'
import { TableroSemana } from '../componentes/TableroSemana'
import { TarjetaPlatillo } from '../componentes/TarjetaPlatillo'
import { SEMANA, type TiempoComida } from '../entidades'
import { comidasDelDia, diaDe, ingredientesDe, resumenPlan, type Comidas } from '../estado/semana'
import calendario from '../assets/calendario.svg'

type Props = { comidas: Comidas | null; tiempos: TiempoComida[]; comprados: string[]; enCasa: string[]; /** Fechas de la próxima semana planeada. */ proxima?: string; onVerProxima: () => void; onPlanear: () => void }

/** «Crema», «Crema y tomate verde», «Crema, tomate verde y 3 más». */
const enumerar = (nombres: string[]) => {
  const [primero, ...resto] = nombres.map((n, i) => (i ? n[0].toLowerCase() + n.slice(1) : n))
  if (!resto.length) return primero
  if (resto.length === 1) return `${primero} y ${resto[0]}`
  return `${primero}, ${resto[0]} y ${resto.length - 1} más`
}

/** Pantallas «10 · Hoy» y «11 · Hoy · móvil»: primero lo de hoy, luego mañana y al final la semana. */
export function PaginaHoy({ comidas, tiempos, comprados, enCasa, proxima, onVerProxima, onPlanear }: Props) {
  const hoy = diaDe(SEMANA.hoy)
  /** El domingo, mañana ya es otra semana. */
  const manana = SEMANA.hoy < 7 ? diaDe(SEMANA.hoy + 1) : undefined
  const plan = resumenPlan(comidas, tiempos, SEMANA.hoy)
  const titulo = `Hoy, ${hoy.nombre} ${hoy.fecha}`

  if (!plan.planeadas)
    return (
      <div className="pantalla pantalla--columna">
        <Encabezado titulo={titulo} detalle="Aún no hay plan." />
        {proxima ? (
          <EstadoVacio alto icono={calendario} titulo="Tu próxima semana ya está planeada" descripcion={`Del ${proxima}. Desde el lunes, aquí verás qué toca cocinar cada día.`}>
            <Boton conFlecha onClick={onVerProxima}>Ver mi plan</Boton>
            <Boton variante="suave" onClick={onPlanear}>Planear esta semana</Boton>
          </EstadoVacio>
        ) : (
          <EstadoVacio alto icono={calendario} titulo="Planea tu semana y te damos la lista del súper" descripcion="Son 3 pasos: dinos para quién cocinas, elige un menú y revisa. Nosotros sumamos los ingredientes.">
            <Boton conFlecha onClick={onPlanear}>Planear mi semana</Boton>
          </EstadoVacio>
        )}
      </div>
    )

  const deHoy = comidasDelDia(comidas, hoy.n, tiempos)
  const deManana = manana && comidasDelDia(comidas, manana.n, tiempos)
  const puestas = deHoy.flatMap(c => (c.comida ? [c.comida] : []))
  const enCocina = puestas.filter(c => c.receta)
  const detalle = !puestas.length ? 'Elige qué comer.' : enCocina.length > 0 && enCocina.every(c => c.cocinado) ? 'Ya cocinaste todo.' : 'Esto vas a comer.'

  // Solo lo que hace falta para lo que aún no se cocina hoy.
  const faltan = new Map<string, string>()
  for (const c of enCocina)
    if (!c.cocinado && !c.sobras)
      for (const i of ingredientesDe(c.receta!))
        if (!comprados.includes(i.ingrediente_id) && !enCasa.includes(i.ingrediente_id)) faltan.set(i.ingrediente_id, i.ingrediente.nombre)

  return (
    <div className="pantalla pantalla--columna pantalla-hoy">
      <Encabezado titulo={titulo} detalle={detalle} />
      <section className="seccion" aria-label="Hoy">
        <ul className="platillos">
          {deHoy.map(c => <li key={c.clave}><TarjetaPlatillo {...c} /></li>)}
        </ul>
        {faltan.size > 0 && <Banner mensaje={`Para hoy te falta comprar: ${enumerar([...faltan.values()])}.`} accion="Ver mi lista" href="#/lista-super" />}
      </section>
      {manana && deManana ? (
        <section className="seccion" aria-label="Mañana">
          <EncabezadoSeccion titulo={`Mañana, ${manana.nombre} ${manana.fecha}`} />
          <ul className="platillos">
            {deManana.map(c => <li key={c.clave}><TarjetaPlatillo {...c} tamano="compacta" /></li>)}
          </ul>
        </section>
      ) : proxima ? (
        <Banner mensaje="Mañana empieza otra semana y ya la tienes planeada." accion="Ver mi plan" onAccion={onVerProxima} />
      ) : (
        <Banner mensaje="Mañana empieza otra semana y aún no tiene plan." accion="Planearla" onAccion={onPlanear} />
      )}
      <section className="seccion" aria-label="Toda la semana">
        <div className="semana-titulo">
          <EncabezadoSeccion titulo="Toda la semana" />
          <p className="texto-ayuda">{plan.planeadas} de {plan.total} comidas planeadas</p>
        </div>
        <TableroSemana comidas={comidas} tiempos={tiempos} hoy={hoy.n} />
      </section>
    </div>
  )
}
