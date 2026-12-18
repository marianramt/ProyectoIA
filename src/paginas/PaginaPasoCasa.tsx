import { Boton } from '../componentes/Boton'
import { Icono } from '../componentes/Icono'
import { Pasos } from '../componentes/Pasos'
import { Preferencias, resumenPreferencias } from '../componentes/Preferencias'
import { SelectorCantidad } from '../componentes/SelectorCantidad'
import { SEMANA, TIEMPOS, type Dieta, type TiempoComida } from '../entidades'
import { desdeDia, diaDe, diasPorPlanear, plural, textosSemana } from '../estado/semana'
import check from '../assets/check.svg'
import chevron from '../assets/chevron-derecha.svg'
import '../componentes/SelectorSemana.css'
import './PaginaPasoCasa.css'

type Props = {
  /** 0 = esta semana, 1 = la próxima… */
  semana: number
  /** Las que ya tienen plan: elegir otro menú lo reemplaza. */
  planeadas: number[]
  onSemana: (n: number) => void
  /** Solo si hay un plan al cual volver. */
  onCancelar?: () => void
  personas: number
  tiempos: TiempoComida[]
  onPersonas: (n: number) => void
  onTiempos: (t: TiempoComida[]) => void
  preferencias: { evita: string[]; dieta: Dieta }
  onPreferencias: (p: { evita?: string[]; dieta?: Dieta }) => void
}

/** Paso 1 · Tu casa: qué semana, para cuántos y qué comidas. Ya viene contestado; basta con continuar. */
export function PaginaPasoCasa({ semana, planeadas, onSemana, onCancelar, personas, tiempos, onPersonas, onTiempos, preferencias, onPreferencias }: Props) {
  const hoy = diaDe(SEMANA.hoy)
  const dias = 8 - desdeDia(semana)
  const elegidas = resumenPreferencias(preferencias)
  const alternar = (t: TiempoComida) => onTiempos(TIEMPOS.map(x => x.id).filter(x => (x === t ? !tiempos.includes(x) : tiempos.includes(x))))
  return (
    <div className="pantalla guiado">
      <header className="guiado-cabeza">
        <Pasos actual={1} />
        <h1>¿Para quién cocinas?</h1>
        <p>Con esto calculamos las cantidades de tu lista del súper.</p>
      </header>
      <div className="guiado-centro">
        <section className="pregunta" aria-labelledby="que-semana">
          <h2 id="que-semana">¿Qué semana planeas?</h2>
          <div className="semanas casa-semanas">
            {[...new Set([0, 1, semana])].map(n => (
              <button key={n} type="button" className={`semana-opcion${n === semana ? ' is-activa' : ''}`} aria-pressed={n === semana} onClick={() => onSemana(n)}>
                <span>{textosSemana(n).titulo}</span>
                <span>{diasPorPlanear(n)}{planeadas.includes(n) && ' · con plan'}</span>
              </button>
            ))}
          </div>
          <p className="texto-ayuda">Hoy es {hoy.nombre} {hoy.fecha}. Solo planeamos de hoy en adelante.</p>
        </section>
        <section className="pregunta">
          <h2>¿Cuántas personas comen?</h2>
          <SelectorCantidad etiqueta="Personas" valor={personas} onCambio={onPersonas} />
        </section>
        <fieldset className="pregunta">
          <legend>¿Qué comidas quieres planear?</legend>
          <div className="casa-comidas">
            {TIEMPOS.map(t => (
              <label key={t.id} className="casa-comida">
                <input type="checkbox" checked={tiempos.includes(t.id)} onChange={() => alternar(t.id)} />
                <span className="casa-comida-marca"><Icono src={check} size={14} /></span>
                {t.nombre}
              </label>
            ))}
          </div>
          <p className="texto-ayuda" role="status">{tiempos.length ? `${tiempos.length * dias === 1 ? 'Es' : 'Son'} ${plural(tiempos.length * dias, 'comida')} en la semana. Nosotros las proponemos.` : 'Elige al menos una para continuar.'}</p>
        </fieldset>
        <details className="casa-preferencias">
          <summary>
            <span>
              Alergias y dieta (opcional)
              <small>{elegidas || 'Quitamos de tu menú lo que no comen. No necesitas cuenta.'}</small>
            </span>
            <Icono src={chevron} size={20} />
          </summary>
          <div className="casa-preferencias-cuerpo"><Preferencias {...preferencias} onCambio={onPreferencias} /></div>
        </details>
        <div className="guiado-acciones guiado-acciones--pie">
          {onCancelar && <Boton variante="fantasma" onClick={onCancelar}>Cancelar</Boton>}
          <Boton conFlecha disabled={!tiempos.length} onClick={() => { window.location.hash = '/plan-semanal/menu' }}>Continuar</Boton>
        </div>
      </div>
    </div>
  )
}
