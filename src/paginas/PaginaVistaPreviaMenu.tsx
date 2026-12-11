import { useId, useState } from 'react'
import { Breadcrumb } from '../componentes/Breadcrumb'
import { ListaMenus } from '../componentes/ListaMenus'
import { LineaDato } from '../componentes/LineaDato'
import { SelectorCantidad } from '../componentes/SelectorCantidad'
import { NOTAS_MENU, recetasDelMenu, type MenuPrearmado } from '../entidades'
import flechaSalida from '../assets/flecha-salida.svg'
import './PaginaVistaPreviaMenu.css'

const DIAS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']
const PLATILLOS_VISIBLES = 4

/** «Semana del 7 al 13 dic» para la semana (lunes a domingo) de la fecha dada. */
function textoSemana(hoy = new Date()) {
  const lunes = new Date(hoy)
  lunes.setDate(hoy.getDate() - ((hoy.getDay() + 6) % 7))
  const domingo = new Date(lunes)
  domingo.setDate(lunes.getDate() + 6)
  const mes = (d: Date) => d.toLocaleDateString('es-MX', { month: 'short' }).replace('.', '')
  const inicio = lunes.getMonth() === domingo.getMonth() ? `${lunes.getDate()}` : `${lunes.getDate()} ${mes(lunes)}`
  return `Semana del ${inicio} al ${domingo.getDate()} ${mes(domingo)}`
}

type Props = {
  menu: MenuPrearmado
  menus: MenuPrearmado[]
  hrefMenu: (menu: MenuPrearmado) => string
  hrefPlanSemanal: string
  hrefEmpezarDeCero: string
  hrefUsarMenu: string
  personasIniciales?: number
}

/** Pantalla «01b · Vista previa de menú»: revisa un menú prearmado y úsalo. */
export function PaginaVistaPreviaMenu({ menu, menus, hrefMenu, hrefPlanSemanal, hrefEmpezarDeCero, hrefUsarMenu, personasIniciales = 4 }: Props) {
  const [personas, setPersonas] = useState(personasIniciales)
  const idMenus = useId()
  const idPanel = useId()
  const platillos = recetasDelMenu(menu.id)
  const visibles = platillos.slice(0, PLATILLOS_VISIBLES)

  return (
    <div className="vista-previa">
      <div className="vista-previa-columna">
        <header className="vista-previa-encabezado">
          <Breadcrumb migas={[{ texto: 'Plan semanal', href: hrefPlanSemanal }, { texto: menu.nombre }]} />
          <p className="etiqueta">Paso 1 de 3 · Planea</p>
          <h1 className="vista-previa-titulo">
            {menu.nombre}. <span>Revísala y úsala.</span>
          </h1>
        </header>

        <div className="vista-previa-acciones">
          <a href={hrefEmpezarDeCero} className="boton boton--contorno">
            Empezar de cero
          </a>
        </div>

        <section aria-labelledby={idMenus} className="vista-previa-seccion">
          <h2 id={idMenus} className="encabezado-seccion">
            Menús prearmados
          </h2>
          <ListaMenus menus={menus} hrefMenu={hrefMenu} seleccionadoId={menu.id} />
        </section>
      </div>

      <aside className="panel-menu" aria-labelledby={idPanel}>
        <div className="panel-menu-columna">
          <p className="etiqueta etiqueta--panel">Menú que elegiste</p>
          <h2 id={idPanel} className="panel-menu-titulo">
            {menu.nombre}
          </h2>
          <p className="panel-menu-datos">
            {textoSemana()} · {menu.num_platillos} platillos
          </p>
          <SelectorCantidad etiqueta="Personas" valor={personas} onCambio={setPersonas} />
          <div className="panel-menu-lista">
            {NOTAS_MENU[menu.id] && <p className="panel-menu-nota">{NOTAS_MENU[menu.id]}</p>}
            <div className="panel-menu-platillos">
              <p className="etiqueta etiqueta--panel">
                Primeros {visibles.length} de {platillos.length} platillos
              </p>
              <ul>
                {visibles.map(({ dia, receta }) => (
                  <LineaDato key={receta.id} texto={receta.nombre} dato={DIAS[(dia - 1) % 7]} />
                ))}
              </ul>
            </div>
          </div>
        </div>
        <a href={hrefUsarMenu} className="boton boton--destacado">
          Usar este menú
          <span className="boton-circulo" aria-hidden="true">
            <img src={flechaSalida} alt="" width={18} height={18} />
          </span>
        </a>
      </aside>
    </div>
  )
}
