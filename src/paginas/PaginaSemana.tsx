import { useState } from 'react'
import { Boton } from '../componentes/Boton'
import { HojaPlatillo } from '../componentes/HojaPlatillo'
import { Pasos } from '../componentes/Pasos'
import { TableroSemana } from '../componentes/TableroSemana'
import { SEMANA, type TiempoComida } from '../entidades'
import { partes, plural, resumenPlan, type Comidas } from '../estado/semana'
import './PaginaSemana.css'

type Props = {
  comidas: Comidas | null
  tiempos: TiempoComida[]
  personas: number
  articulos: number
  /** Paso 3 del recorrido; si no, es la semana ya planeada. */
  revisando: boolean
  onCompletar: () => void
  onPorciones: (clave: string, n: number) => void
  onDoble: (clave: string, si: boolean) => void
  onFuera: (clave: string) => void
}

/** Paso 3 · Revisa, y también «Tu semana» cuando ya hay plan: el mismo tablero. */
export function PaginaSemana({ comidas, tiempos, personas, articulos, revisando, onCompletar, onPorciones, onDoble, onFuera }: Props) {
  const [abierta, setAbierta] = useState<string | null>(null)
  const plan = resumenPlan(comidas, tiempos)
  const faltan = plan.faltan.length
  const comida = abierta ? comidas?.[abierta] : undefined
  const resumen = `${plural(plan.enCasa, 'comida')} en casa${plan.fuera ? ` · ${plan.fuera} fuera` : ''} · ${plural(personas, 'persona')} · ${plural(articulos, 'artículo')} en tu lista`
  return (
    <div className="pantalla guiado">
      <header className="guiado-cabeza">
        {revisando && <Pasos actual={3} />}
        <h1>{revisando ? (faltan ? 'Así va tu semana' : 'Tu semana está lista') : 'Tu semana'}</h1>
        <p>Toca un platillo si quieres cambiarlo.</p>
      </header>
      {faltan > 0 && (
        <div className="completar">
          <p>{faltan === 1 ? 'Queda 1 comida' : `Quedan ${faltan} comidas`} sin elegir. Puedes dejarlas así.</p>
          <Boton variante="suave" onClick={onCompletar}>Llenarlas por mí</Boton>
        </div>
      )}
      <TableroSemana comidas={comidas} tiempos={tiempos} hoy={revisando ? undefined : SEMANA.hoy} onTocar={setAbierta} />
      <div className="guiado-acciones guiado-acciones--fija">
        <p className="guiado-resumen"><strong>{SEMANA.texto}</strong>{resumen}</p>
        {revisando ? <Boton variante="fantasma" href="#/plan-semanal/menu">Atrás</Boton> : <Boton variante="fantasma" href="#/plan-semanal/empezar">Armar otra</Boton>}
        <Boton conFlecha href="#/lista-super">{revisando ? 'Listo, ver mi lista' : 'Ver mi lista'}</Boton>
      </div>
      {abierta && comida?.receta && (
        <HojaPlatillo
          {...partes(abierta)}
          clave={abierta}
          comida={comida}
          personas={personas}
          onPorciones={n => onPorciones(abierta, n)}
          onDoble={si => onDoble(abierta, si)}
          onFuera={() => { onFuera(abierta); setAbierta(null) }}
          onCerrar={() => setAbierta(null)}
        />
      )}
    </div>
  )
}
