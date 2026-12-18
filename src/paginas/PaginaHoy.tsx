import { Banner } from '../componentes/Banner'
import { Boton } from '../componentes/Boton'
import { Encabezado, EncabezadoSeccion } from '../componentes/Encabezado'
import { EstadoVacio } from '../componentes/EstadoVacio'
import { TableroSemana } from '../componentes/TableroSemana'
import { TarjetaPlatillo } from '../componentes/TarjetaPlatillo'
import { SEMANA, type TiempoComida } from '../entidades'
import { comidasDelDia, diaDe, ingredientesDe, resumenPlan, type Comidas } from '../estado/semana'
import calendario from '../assets/calendario.svg'

type Props = { comidas: Comidas | null; tiempos: TiempoComida[]; comprados: string[]; enCasa: string[] }

/** «Crema», «Crema y tomate verde», «Crema, tomate verde y 3 más». */
const enumerar = (nombres: string[]) => {
  const [primero, ...resto] = nombres.map((n, i) => (i ? n[0].toLowerCase() + n.slice(1) : n))
  if (!resto.length) return primero
  if (resto.length === 1) return `${primero} y ${resto[0]}`
  return `${primero}, ${resto[0]} y ${resto.length - 1} más`
}

/** Pantallas «10 · Hoy» y «11 · Hoy · móvil»: primero lo de hoy, luego mañana y al final la semana. */
export function PaginaHoy({ comidas, tiempos, comprados, enCasa }: Props) {
  const hoy = diaDe(SEMANA.hoy)
  const manana = diaDe(SEMANA.hoy + 1)
  const plan = resumenPlan(comidas, tiempos)
  const titulo = `Hoy, ${hoy.nombre} ${hoy.fecha}`

  if (!plan.planeadas)
    return (
      <div className="pantalla pantalla--columna">
        <Encabezado titulo={titulo} detalle="Aún no hay plan." />
        <EstadoVacio alto icono={calendario} titulo="Planea y aquí verás qué cocinar" descripcion="Elige qué vas a comer esta semana y cada día te decimos qué toca.">
          <Boton conFlecha href="#/plan-semanal">Planear mi semana</Boton>
        </EstadoVacio>
      </div>
    )

  const deHoy = comidasDelDia(comidas, hoy.n, tiempos)
  const deManana = comidasDelDia(comidas, manana.n, tiempos)
  const puestas = deHoy.flatMap(c => (c.comida ? [c.comida] : []))
  const enCocina = puestas.filter(c => c.receta)
  const detalle = !puestas.length ? 'Elige qué comer.' : enCocina.length > 0 && enCocina.every(c => c.cocinado) ? 'Ya cocinaste todo.' : 'Esto vas a comer.'

  // Solo lo que hace falta para lo que aún no se cocina hoy.
  const faltan = new Map<string, string>()
  for (const c of enCocina)
    if (!c.cocinado && !c.sobras)
      for (const i of ingredientesDe(c.receta!))
        if (!comprados.includes(i.ingrediente_id) && !enCasa.includes(i.ingrediente_id)) faltan.set(i.ingrediente_id, i.ingrediente.nombre)

  const cambiable = deManana.find(c => c.tiempo === 'comida' && c.comida?.receta) ?? deManana.find(c => c.comida?.receta)

  return (
    <div className="pantalla pantalla--columna pantalla-hoy">
      <Encabezado titulo={titulo} detalle={detalle} />
      <section className="seccion" aria-label="Hoy">
        <ul className="platillos">
          {deHoy.map(c => <li key={c.clave}><TarjetaPlatillo {...c} /></li>)}
        </ul>
        {faltan.size > 0 && <Banner mensaje={`Para hoy te falta comprar: ${enumerar([...faltan.values()])}.`} accion="Ver mi lista" href="#/lista-super" />}
      </section>
      <section className="seccion" aria-label="Mañana">
        <EncabezadoSeccion titulo={`Mañana, ${manana.nombre} ${manana.fecha}`} accion={cambiable && <a className="enlace-texto" href={`#/plan-semanal/elegir/${manana.n}/${cambiable.tiempo}`}>Cambiar platillo</a>} />
        <ul className="platillos">
          {deManana.map(c => <li key={c.clave}><TarjetaPlatillo {...c} tamano="compacta" /></li>)}
        </ul>
      </section>
      <section className="seccion" aria-label="Toda la semana">
        <div className="semana-titulo">
          <EncabezadoSeccion titulo="Toda la semana" accion={<a className="enlace-texto" href="#/plan-semanal">Editar semana</a>} />
          <p className="texto-ayuda">{plan.planeadas} de {plan.total} comidas planeadas</p>
        </div>
        <TableroSemana comidas={comidas} tiempos={tiempos} hoy={hoy.n} />
      </section>
      {plan.enCasa > 0 && <div className="centrado"><Boton variante="fantasma" href="#/plan-semanal/cierre">Cerrar mi semana</Boton></div>}
    </div>
  )
}
