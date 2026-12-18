import { Boton } from '../componentes/Boton'
import { FotoPlatillo } from '../componentes/FotoPlatillo'
import { Icono } from '../componentes/Icono'
import { Pasos } from '../componentes/Pasos'
import { CAMBIOS_SUGERIDOS, FOTO_MENU, NOTAS_MENU, recetaPorId, type MenuPrearmado } from '../entidades'
import tiempo from '../assets/tiempo.svg'
import calendario from '../assets/calendario.svg'
import repetir from '../assets/repetir.svg'
import sumar from '../assets/sumar.svg'
import './PaginaPasoMenu.css'

type Props = {
  menus: MenuPrearmado[]
  /** Ya planeó antes: puede repetir su semana (S1-01-03). */
  recurrente: boolean
  /** Solo si no es la semana en curso. */
  semana?: string
  /** Fechas de la semana anterior, si se puede copiar tal cual. */
  anterior?: string
  onUsarMenu: (m: MenuPrearmado) => void
  onRepetir: () => void
  onPlan4Dias: () => void
  onElegirYo: () => void
}
type Opcion = { id: string; titulo: string; nota: string; dato: string; icono: string; etiqueta?: string; alElegir: () => void }

/** Paso 2 · Tu menú: un toque llena la semana y avanza. */
export function PaginaPasoMenu({ menus, recurrente, semana, anterior, onUsarMenu, onRepetir, onPlan4Dias, onElegirYo }: Props) {
  const opciones: Opcion[] = [
    ...(recurrente
      ? [{ id: 'repetir', titulo: anterior ? `Repite la del ${anterior}` : 'Repite tu semana pasada', nota: anterior ? 'Los mismos platillos. Después cambias los que quieras.' : `Con 2 cambios para no aburrirte: ${CAMBIOS_SUGERIDOS.map(c => recetaPorId(c.receta)!.nombre.toLowerCase()).join(' y ')}.`, dato: 'Lo que ya conoces', icono: repetir, etiqueta: 'Para ti', alElegir: onRepetir }]
      : []),
    ...menus.map((m, i) => ({ id: m.id, titulo: m.nombre, nota: NOTAS_MENU[m.id], dato: `${m.tiempo_promedio_min} min por comida`, icono: tiempo, etiqueta: !recurrente && i === 0 ? 'El más fácil' : undefined, alElegir: () => onUsarMenu(m) })),
    { id: 'plan-4-dias', titulo: 'Plan de 4 días', nota: 'Comparten pollo, jitomate y tortilla: si te saltas una, nada se desperdicia.', dato: 'Solo 4 comidas', icono: calendario, alElegir: onPlan4Dias },
  ]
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
              <span className="menu-foto"><FotoPlatillo receta={FOTO_MENU[o.id]} ancho="440px" />{o.etiqueta && <span className="chip-dato">{o.etiqueta}</span>}</span>
              <span className="menu-texto">
                <span className="menu-titulo">{o.titulo}</span>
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
