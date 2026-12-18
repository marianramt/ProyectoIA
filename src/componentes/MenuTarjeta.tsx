import { PLAN_4_DIAS, TIPO_MENU, recetaPorId, type MenuPrearmado } from '../entidades'
import { diaDe } from '../estado/semana'
import { Boton } from './Boton'
import { Icono } from './Icono'
import { GrupoLineas, Panel } from './Panel'
import platillos from '../assets/platillos.svg'
import tiempo from '../assets/tiempo.svg'
import './MenuTarjeta.css'

/** MenuPrearmado / Tarjeta (móvil): el menú se usa desde la misma tarjeta. */
export function ListaMenusMovil({ menus, hrefMenu, onUsar, variante }: { menus: MenuPrearmado[]; hrefMenu: (m: MenuPrearmado) => string; onUsar: (m: MenuPrearmado) => void; variante: 'principal' | 'suave' }) {
  return (
    <ul className="menus-movil">
      {menus.map(m => (
        <li key={m.id}>
          <span className="menus-movil-foto"><span className="chip-dato">{TIPO_MENU[m.tipo]}</span></span>
          <div>
            <h3><a href={hrefMenu(m)}>{m.nombre}</a></h3>
            <p className="menus-movil-datos">
              <span><Icono src={platillos} />{m.num_platillos} platillos</span>
              <span><Icono src={tiempo} />{m.tiempo_promedio_min} min promedio</span>
            </p>
            {m.ingredientes_compartidos && <p>Ingredientes compartidos</p>}
            <Boton variante={variante} aria-label={`Usar este menú: ${m.nombre}`} onClick={() => onUsar(m)}>Usar este menú</Boton>
          </div>
        </li>
      ))}
    </ul>
  )
}

/** Plan con huecos de 4 días (S1-01-01). */
export function PanelPlan4Dias({ onUsar }: { onUsar: () => void }) {
  return (
    <Panel titulo="Plan de 4 días" nota="Recetas que comparten ingredientes: si te saltas una, nada se desperdicia." acciones={<Boton variante="destacado" onClick={onUsar}>Usar este plan</Boton>}>
      <GrupoLineas lineas={PLAN_4_DIAS.map(p => ({ texto: recetaPorId(p.receta)!.nombre, dato: diaDe(p.dia).corto }))} />
    </Panel>
  )
}
