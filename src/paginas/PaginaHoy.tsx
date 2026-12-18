import { Boton } from '../componentes/Boton'
import { Encabezado, EncabezadoSeccion } from '../componentes/Encabezado'
import { EstadoVacio } from '../componentes/EstadoVacio'
import { ListaPlatillos } from '../componentes/FilaPlatillo'
import { GrupoLineas, Panel } from '../componentes/Panel'
import { Cifras } from '../componentes/Cifras'
import { useEsMovil } from '../componentes/useEsMovil'
import { SEMANA, recetaPorId } from '../entidades'
import { comidasDelDia, diaDe, formatoReceta, ingredientesDe, resumenPlan, type Articulo, type Comidas } from '../estado/semana'
import calendario from '../assets/calendario.svg'

type Props = { comidas: Comidas | null; personas: number; lista: Articulo[]; comprados: string[]; enCasa: string[] }

/** Pantallas «10 · Hoy» y «11 · Hoy · móvil»: lo que toca cocinar hoy y mañana. */
export function PaginaHoy({ comidas, personas, lista, comprados, enCasa }: Props) {
  const esMovil = useEsMovil()
  const hoy = diaDe(SEMANA.hoy)
  const manana = diaDe(SEMANA.hoy + 1)
  const plan = resumenPlan(comidas)
  const filas = (dia: number) =>
    comidasDelDia(comidas, dia).flatMap(c =>
      c.comida ? [{ dia, tiempo: c.tiempo, clave: c.clave, comida: c.comida, href: c.comida.receta ? `#/inicio/receta/${c.clave}` : undefined }] : [],
    )
  const deHoy = filas(hoy.n)
  const deManana = filas(manana.n)

  if (!plan.planeadas)
    return (
      <div className="pantalla pantalla--columna">
        <Encabezado etiqueta="Paso 3 de 3 · Cocina" titulo={`Hoy, ${hoy.nombre} ${hoy.fecha}`} detalle="Aún no hay plan." />
        <EstadoVacio alto icono={calendario} titulo="Planea y aquí verás qué cocinar" descripcion="Elige qué vas a comer esta semana y cada día te decimos qué toca.">
          <Boton conFlecha href="#/plan-semanal">Planear mi semana</Boton>
        </EstadoVacio>
      </div>
    )

  const tiene = (id: string) => comprados.includes(id) || enCasa.includes(id)
  const listos = lista.filter(a => tiene(a.ingrediente.id)).length
  const completo = lista.length > 0 && listos === lista.length
  const detalle = !deHoy.length ? 'No planeaste comidas.' : completo ? 'Todo listo.' : 'Te falta comprar.'

  const siguiente = deHoy.find(f => f.tiempo === 'comida' && f.comida.receta && !f.comida.cocinado) ?? deHoy.find(f => f.comida.receta && !f.comida.cocinado)
  const recetaHoy = siguiente?.comida.receta ? recetaPorId(siguiente.comida.receta) : undefined
  const suyos = recetaHoy ? ingredientesDe(recetaHoy.id) : []
  const primeraManana = deManana.find(f => f.tiempo === 'comida' && f.comida.receta) ?? deManana.find(f => f.comida.receta)

  return (
    <div className="pantalla pantalla--columna">
      <Encabezado
        etiqueta="Paso 3 de 3 · Cocina"
        titulo={`Hoy, ${hoy.nombre} ${hoy.fecha}`}
        detalle={detalle}
        detalleMovil={deHoy.length && completo ? `Todo listo para ${deHoy.length === 1 ? 'tu comida' : `tus ${deHoy.length} comidas`}.` : detalle}
      />
      {!esMovil && (
        <Cifras
          cifras={[
            { valor: `${deHoy.length} de 3`, texto: 'Comidas decididas hoy' },
            { valor: `${listos} de ${lista.length}`, texto: 'Ingredientes en tu cocina' },
            { valor: `${plan.planeadas} de ${plan.total}`, texto: 'Comidas planeadas esta semana' },
          ]}
        />
      )}
      <section className="seccion" aria-label="Hoy">
        {!esMovil && <EncabezadoSeccion titulo="Hoy" accion={<a className="enlace-texto" href="#/plan-semanal/planear">Ver semana</a>} />}
        {deHoy.length ? (
          <ListaPlatillos filas={deHoy} />
        ) : (
          <EstadoVacio icono={calendario} titulo="Hoy no tienes nada planeado" descripcion="Elige un platillo y lo sumamos a tu lista.">
            <Boton conFlecha href={`#/plan-semanal/elegir/${hoy.n}/comida`}>Elegir platillo</Boton>
          </EstadoVacio>
        )}
      </section>
      {esMovil && recetaHoy && siguiente && (
        <Panel
          titulo={`${siguiente.tiempo[0].toUpperCase()}${siguiente.tiempo.slice(1)} de hoy`}
          nota={`${recetaHoy.nombre} · ${suyos.every(i => tiene(i.ingrediente_id)) ? 'ya tienes todo en tu cocina' : 'te faltan ingredientes'}`}
          acciones={<Boton variante="destacado" href={siguiente.href}>Ver la receta</Boton>}
        >
          <GrupoLineas lineas={suyos.slice(0, 4).map(i => ({ texto: i.ingrediente.nombre, dato: formatoReceta((i.cantidad * (siguiente.comida.porciones ?? personas)) / 4, i.unidad) }))} />
        </Panel>
      )}
      {deManana.length > 0 && (
        <section className="seccion" aria-label="Mañana">
          <EncabezadoSeccion titulo={`Mañana, ${manana.nombre} ${manana.fecha}`} accion={primeraManana && <a className="enlace-texto" href={`#/plan-semanal/cambiar/${manana.n}/${primeraManana.tiempo}`}>Cambiar platillo</a>} />
          <ListaPlatillos filas={deManana} />
        </section>
      )}
      {plan.enCasa > 0 && <div className="centrado"><Boton variante="fantasma" href="#/plan-semanal/cierre">Cerrar mi semana</Boton></div>}
    </div>
  )
}
