import { Boton } from '../componentes/Boton'
import { FotoPlatillo } from '../componentes/FotoPlatillo'
import { Icono } from '../componentes/Icono'
import { Pasos } from '../componentes/Pasos'
import { CAMBIOS_SUGERIDOS, FOTO_MENU, NOTAS_CON_PREFERENCIAS, NOTAS_MENU, recetaPorId, type MenuPrearmado } from '../entidades'
import { plural, type Comidas } from '../estado/semana'
import tiempo from '../assets/tiempo.svg'
import calendario from '../assets/calendario.svg'
import repetir from '../assets/repetir.svg'
import sumar from '../assets/sumar.svg'
import './PaginaPasoMenu.css'

/** Lo que se adelanta de cada menú: 3 platillos y cuánto hay que comprar. */
type Vista = { platillos: string[]; articulos: number }

type Props = {
  menus: { menu: MenuPrearmado; vista: Vista }[]
  /** Ya planeó antes: puede repetir su semana (S1-01-03). */
  repetida?: { comidas: Comidas; vista: Vista }
  /** Solo si todavía caben 4 días en la semana. */
  plan4?: Vista
  /** Las preferencias de la casa cambiaron platillos: las notas no nombran ingredientes. */
  conPreferencias: boolean
  /** Solo si no es la semana en curso. */
  semana?: string
  /** Fechas de la semana anterior, si se puede copiar tal cual. */
  anterior?: string
  onUsarMenu: (m: MenuPrearmado) => void
  onRepetir: () => void
  onPlan4Dias: () => void
  onElegirYo: () => void
}
type Opcion = { id: string; titulo: string; platillos: string[]; nota: string; dato: string; icono: string; etiqueta?: string; etiquetaMovil?: string; alElegir: () => void }

/** Paso 2 · Tu menú: un toque llena la semana y avanza. */
export function PaginaPasoMenu({ menus, repetida, plan4, conPreferencias, semana, anterior, onUsarMenu, onRepetir, onPlan4Dias, onElegirYo }: Props) {
  // Solo se anuncian los cambios que sí quedaron en el plan.
  const cambios = CAMBIOS_SUGERIDOS.filter(c => repetida?.comidas[c.clave]?.receta === c.receta).map(c => recetaPorId(c.receta)!.nombre.toLowerCase())
  const notaRepetir = anterior ? 'Los mismos platillos. Después cambias los que quieras.' : cambios.length ? `Con ${plural(cambios.length, 'cambio')} para no aburrirte: ${cambios.join(' y ')}.` : 'Después cambias los platillos que quieras.'
  const cuatroDias: Opcion[] = plan4
    ? [{ id: 'plan-4-dias', titulo: 'Plan de 4 días', platillos: plan4.platillos, nota: `Comparten ${conPreferencias ? 'ingredientes' : 'pollo, jitomate y tortilla'}: si te saltas una, nada se desperdicia.`, dato: `Solo 4 comidas · ${plural(plan4.articulos, 'artículo')}`, icono: calendario, etiqueta: repetida ? undefined : 'Para empezar', etiquetaMovil: 'Empieza', alElegir: onPlan4Dias }]
    : []
  const prearmados: Opcion[] = menus.map(({ menu, vista }) => ({ id: menu.id, titulo: menu.nombre, platillos: vista.platillos, nota: (conPreferencias && NOTAS_CON_PREFERENCIAS[menu.id]) || NOTAS_MENU[menu.id], dato: `${menu.tiempo_promedio_min} min por comida · ${plural(vista.articulos, 'artículo')}`, icono: tiempo, alElegir: () => onUsarMenu(menu) }))
  // La primera vez, lo más corto va primero; después, repetir.
  const opciones: Opcion[] = repetida
    ? [{ id: 'repetir', titulo: anterior ? `Repite la del ${anterior}` : 'Repite tu semana pasada', platillos: repetida.vista.platillos, nota: notaRepetir, dato: 'Lo que ya conoces', icono: repetir, etiqueta: 'Para ti', alElegir: onRepetir }, ...prearmados, ...cuatroDias]
    : [...cuatroDias, ...prearmados]
  return (
    <div className="pantalla guiado">
      <header className="guiado-cabeza">
        <Pasos actual={2} />
        {semana && <p className="guiado-semana">{semana}</p>}
        <h1>{semana ? '¿Qué se te antoja?' : '¿Qué se te antoja esta semana?'}</h1>
        <p>Toca un menú y llenamos tu semana. Después puedes cambiar lo que quieras.</p>
      </header>
      <ul className="menus">
        {opciones.map(o => (
          <li key={o.id} className={o.id === 'repetir' ? 'menus-ancha' : ''}>
            <button type="button" className="menu" onClick={o.alElegir}>
              <span className="menu-foto"><FotoPlatillo receta={FOTO_MENU[o.id]} ancho="440px" />{o.etiqueta && <span className="chip-dato">{o.etiquetaMovil ? <><span className="solo-escritorio">{o.etiqueta}</span><span className="solo-movil">{o.etiquetaMovil}</span></> : o.etiqueta}</span>}</span>
              <span className="menu-texto">
                <span className="menu-titulo">{o.titulo}</span>
                {o.platillos.length > 0 && <span className="menu-platillos">{o.platillos.join(' · ')}</span>}
                <span className="menu-nota">{o.nota}</span>
                <span className="menu-dato"><Icono src={o.icono} />{o.dato}</span>
              </span>
            </button>
          </li>
        ))}
        <li>
          <button type="button" className="menu menu--propio" onClick={onElegirYo}>
            <Icono src={sumar} size={20} />
            <span className="menu-titulo">Elegir cada platillo</span>
            <span className="menu-nota">Te mostramos opciones, una comida a la vez.</span>
          </button>
        </li>
      </ul>
      <div className="guiado-acciones">
        <Boton variante="fantasma" href="#/plan-semanal/empezar">Atrás</Boton>
      </div>
    </div>
  )
}
