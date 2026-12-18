import { useEffect, useId, useRef, useState } from 'react'
import { Boton } from '../componentes/Boton'
import { Encabezado, EncabezadoSeccion } from '../componentes/Encabezado'
import { ListaMenus } from '../componentes/ListaMenus'
import { ListaMenusMovil, PanelPlan4Dias } from '../componentes/MenuTarjeta'
import { GrupoLineas, Panel } from '../componentes/Panel'
import { SelectorCantidad } from '../componentes/SelectorCantidad'
import { useEsMovil } from '../componentes/useEsMovil'
import { CAMBIOS_SUGERIDOS, SEMANA, SEMANA_BASE, recetaPorId, type MenuPrearmado } from '../entidades'
import './PaginaEmpezar.css'

type Props = {
  menus: MenuPrearmado[]
  personas: number
  onPersonas: (n: number) => void
  hrefMenu: (m: MenuPrearmado) => string
  onEmpezarDeCero: () => void
  onUsarMenu: (m: MenuPrearmado) => void
  onUsarPlan4Dias: () => void
  onRepetir: () => void
}

const CAMBIOS = CAMBIOS_SUGERIDOS.map(c => ({ texto: recetaPorId(c.receta)!.nombre, dato: `en vez de ${c.en_vez_de}` }))
const COMIDAS = Object.keys(SEMANA_BASE).length

/** Pantallas «01 · Empezar la semana» y «12 · móvil» para quien ya planeó antes. */
export function PaginaEmpezar({ menus, personas, onPersonas, hrefMenu, onEmpezarDeCero, onUsarMenu, onUsarPlan4Dias, onRepetir }: Props) {
  const esMovil = useEsMovil()
  const idMenus = useId()
  const [propuesta, setPropuesta] = useState(false)
  const menusSeccion = (
    <section aria-labelledby={idMenus} className="seccion">
      <EncabezadoSeccion id={idMenus} titulo="Menús prearmados" />
      {esMovil ? <ListaMenusMovil menus={menus} hrefMenu={hrefMenu} onUsar={onUsarMenu} variante="principal" /> : <ListaMenus menus={menus} hrefMenu={hrefMenu} />}
    </section>
  )
  const encabezado = <Encabezado etiqueta="Paso 1 de 3 · Planea" titulo="Empieza tu semana" detalle="Elige cómo armarla." />

  if (esMovil)
    return (
      <div className="pantalla pantalla--columna">
        {encabezado}
        <section className="repetir">
          <h2>Repite tu semana pasada</h2>
          <p>Tu plan del 30 nov con 2 cambios: {CAMBIOS.map(c => c.texto).join(' y ')}.</p>
          <Boton variante="suave" onClick={() => setPropuesta(true)}>Ver propuesta</Boton>
        </section>
        <PanelPlan4Dias onUsar={onUsarPlan4Dias} />
        {menusSeccion}
        <Boton variante="fantasma" onClick={onEmpezarDeCero}>Empezar de cero</Boton>
        {propuesta && <Propuesta personas={personas} onCerrar={() => setPropuesta(false)} onRepetir={onRepetir} />}
      </div>
    )

  return (
    <div className="pantalla con-panel">
      <div className="columna">
        {encabezado}
        <div><Boton variante="contorno" onClick={onEmpezarDeCero}>Empezar de cero</Boton></div>
        <button type="button" className="tarjeta-ancha" onClick={onUsarPlan4Dias}>
          <span className="tarjeta-ancha-foto" aria-hidden="true" />
          <span className="tarjeta-ancha-texto">
            <span>
              <span className="tarjeta-ancha-titulo">Plan de 4 días</span>
              <span className="tarjeta-ancha-dias">Lun, mar, jue y vie</span>
            </span>
            <span className="tarjeta-ancha-nota">Comparten pollo, jitomate y tortilla: nada se desperdicia.</span>
          </span>
        </button>
        {menusSeccion}
      </div>
      <Panel etiqueta="Tu semana pasada" titulo="Repite tu semana" datos={`${SEMANA.pasada} · ${COMIDAS} comidas`} acciones={<Boton variante="destacado" onClick={onRepetir}>Repetir mi semana</Boton>}>
        <SelectorCantidad etiqueta="Personas" valor={personas} onCambio={onPersonas} />
        <p className="panel-nota">Te sugerimos 2 cambios para no repetir.</p>
        <GrupoLineas titulo="Cambios sugeridos" lineas={CAMBIOS} />
      </Panel>
    </div>
  )
}

/** Hoja «Vista previa · Repite tu semana · móvil». `dialog` da foco atrapado, Esc y regreso del foco. */
function Propuesta({ personas, onCerrar, onRepetir }: { personas: number; onCerrar: () => void; onRepetir: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current
    if (d && !d.open) d.showModal()
  }, [])
  return (
    <dialog ref={ref} className="hoja" aria-label="Repite tu semana pasada" onClose={onCerrar} onClick={e => e.target === ref.current && ref.current?.close()}>
      <Panel
        titulo="Repite tu semana pasada"
        nota={`Semana del 30 nov · ${COMIDAS} comidas para ${personas} ${personas === 1 ? 'persona' : 'personas'}, con 2 cambios sugeridos.`}
        acciones={
          <>
            <Boton variante="destacado" onClick={onRepetir}>Repetir mi semana</Boton>
            <Boton variante="inverso" onClick={() => ref.current?.close()}>Cancelar</Boton>
          </>
        }
      >
        <GrupoLineas lineas={[...CAMBIOS, { texto: `${COMIDAS - CAMBIOS.length} platillos más`, dato: 'igual que antes' }]} />
      </Panel>
    </dialog>
  )
}
