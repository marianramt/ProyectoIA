import { TarjetaContenido } from './TarjetaContenido'
import type { MenuPrearmado } from '../entidades'
import iconoTiempo from '../assets/tiempo.svg'
import iconoPlatillos from '../assets/platillos.svg'
import './ListaMenus.css'

type Props = {
  menus: MenuPrearmado[]
  hrefMenu: (menu: MenuPrearmado) => string
  /** Menú que se está viendo: su tarjeta va Seleccionada. */
  seleccionadoId?: string
}

/** Cuadrícula de menús prearmados (Tarjeta de contenido / Compacta). */
export function ListaMenus({ menus, hrefMenu, seleccionadoId }: Props) {
  return (
    <ul className="lista-menus">
      {menus.map(menu => (
        <li key={menu.id}>
          <TarjetaContenido
            titulo={menu.nombre}
            href={hrefMenu(menu)}
            seleccionada={menu.id === seleccionadoId}
            metadatos={[
              { icono: iconoTiempo, texto: `${menu.tiempo_promedio_min} min` },
              { icono: iconoPlatillos, texto: `${menu.num_platillos} platillos` },
            ]}
          />
        </li>
      ))}
    </ul>
  )
}
