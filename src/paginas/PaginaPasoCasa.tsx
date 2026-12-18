import { Boton } from '../componentes/Boton'
import { Icono } from '../componentes/Icono'
import { Pasos } from '../componentes/Pasos'
import { SelectorCantidad } from '../componentes/SelectorCantidad'
import { TIEMPOS, type TiempoComida } from '../entidades'
import { plural } from '../estado/semana'
import check from '../assets/check.svg'
import './PaginaPasoCasa.css'

type Props = {
  nombre?: string
  /** Solo si no es la semana en curso. */
  semana?: string
  /** Solo si hay otra semana a la cual volver. */
  onCancelar?: () => void
  personas: number
  tiempos: TiempoComida[]
  onPersonas: (n: number) => void
  onTiempos: (t: TiempoComida[]) => void
}

/** Paso 1 · Tu casa: para cuántos y qué comidas. Ya viene contestado; basta con continuar. */
export function PaginaPasoCasa({ nombre, semana, onCancelar, personas, tiempos, onPersonas, onTiempos }: Props) {
  const alternar = (t: TiempoComida) => onTiempos(TIEMPOS.map(x => x.id).filter(x => (x === t ? !tiempos.includes(x) : tiempos.includes(x))))
  return (
    <div className="pantalla guiado">
      <header className="guiado-cabeza">
        <Pasos actual={1} />
        {semana && <p className="guiado-semana">{semana}</p>}
        <h1>{nombre ? `Hola, ${nombre}. ¿Para quién cocinas?` : '¿Para quién cocinas?'}</h1>
        <p>Con esto calculamos las cantidades de tu lista del súper.</p>
      </header>
      <div className="guiado-centro">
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
          <p className="texto-ayuda" role="status">{tiempos.length ? `Son ${plural(tiempos.length * 7, 'comida')} en la semana. Nosotros las proponemos.` : 'Elige al menos una para continuar.'}</p>
        </fieldset>
        <div className="guiado-acciones guiado-acciones--pie">
          {onCancelar && <Boton variante="fantasma" onClick={onCancelar}>Cancelar</Boton>}
          <Boton conFlecha disabled={!tiempos.length} onClick={() => { window.location.hash = '/plan-semanal/menu' }}>Continuar</Boton>
        </div>
        <p className="texto-ayuda centrado">¿Alguien evita algún alimento? <a href="#/perfil">Agrega tus preferencias</a></p>
      </div>
    </div>
  )
}
