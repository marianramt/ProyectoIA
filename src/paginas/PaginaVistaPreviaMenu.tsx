import { useId } from 'react'
import { Boton } from '../componentes/Boton'
import { Encabezado, EncabezadoSeccion } from '../componentes/Encabezado'
import { ListaMenus } from '../componentes/ListaMenus'
import { GrupoLineas, Panel } from '../componentes/Panel'
import { SelectorCantidad } from '../componentes/SelectorCantidad'
import { DIAS, NOTAS_MENU, SEMANA, recetasDelMenu, type MenuPrearmado } from '../entidades'

const PLATILLOS_VISIBLES = 4

type Props = {
  menu: MenuPrearmado
  menus: MenuPrearmado[]
  personas: number
  onPersonas: (n: number) => void
  hrefMenu: (menu: MenuPrearmado) => string
  hrefPlanSemanal: string
  onEmpezarDeCero: () => void
  onUsarMenu: (menu: MenuPrearmado) => void
}

/** Pantalla «01b · Vista previa de menú»: revisa un menú prearmado y úsalo. */
export function PaginaVistaPreviaMenu({ menu, menus, personas, onPersonas, hrefMenu, hrefPlanSemanal, onEmpezarDeCero, onUsarMenu }: Props) {
  const idMenus = useId()
  const platillos = recetasDelMenu(menu.id)
  const visibles = platillos.slice(0, PLATILLOS_VISIBLES)
  return (
    <div className="pantalla con-panel">
      <div className="columna">
        <Encabezado migas={[{ texto: 'Plan semanal', href: hrefPlanSemanal }, { texto: menu.nombre }]} etiqueta="Paso 1 de 3 · Planea" titulo={menu.nombre} detalle="Revísala y úsala." />
        <div><Boton variante="contorno" onClick={onEmpezarDeCero}>Empezar de cero</Boton></div>
        <section aria-labelledby={idMenus} className="seccion">
          <EncabezadoSeccion id={idMenus} titulo="Menús prearmados" />
          <ListaMenus menus={menus} hrefMenu={hrefMenu} seleccionadoId={menu.id} />
        </section>
      </div>
      <Panel
        etiqueta="Menú que elegiste"
        titulo={menu.nombre}
        datos={`${SEMANA.texto} · ${menu.num_platillos} platillos`}
        acciones={<Boton variante="destacado" onClick={() => onUsarMenu(menu)}>Usar este menú</Boton>}
      >
        <SelectorCantidad etiqueta="Personas" valor={personas} onCambio={onPersonas} />
        {NOTAS_MENU[menu.id] && <p className="panel-nota">{NOTAS_MENU[menu.id]}</p>}
        <GrupoLineas titulo={`Primeros ${visibles.length} de ${platillos.length} platillos`} lineas={visibles.map(({ dia, receta }) => ({ texto: receta.nombre, dato: DIAS[dia - 1].corto }))} />
      </Panel>
    </div>
  )
}
