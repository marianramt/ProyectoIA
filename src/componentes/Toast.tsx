import { useEffect } from 'react'
import { BotonIcono } from './BotonIcono'
import { Icono } from './Icono'
import cerrar from '../assets/cerrar.svg'
import check from '../assets/check-circulo.svg'
import info from '../assets/info.svg'
import './Toast.css'

export type Aviso = {
  id: number
  titulo: string
  mensaje?: string
  accion?: { texto: string; alPulsar: () => void }
  /** Los errores no se cierran solos. */
  tono?: 'exito' | 'error'
}

const DURACION = 7000

/** Notificación / Toast. La región viva existe siempre para que se anuncie al aparecer. */
export function Toast({ aviso, onCerrar }: { aviso: Aviso | null; onCerrar: () => void }) {
  useEffect(() => {
    if (!aviso || aviso.tono === 'error') return
    const t = setTimeout(onCerrar, DURACION)
    return () => clearTimeout(t)
  }, [aviso, onCerrar])

  return (
    <div className="aviso-region" role="status" aria-live="polite">
      {aviso && (
        <div key={aviso.id} className={`aviso${aviso.tono === 'error' ? ' is-error' : ''}`}>
          <span className="aviso-icono">
            <Icono src={aviso.tono === 'error' ? info : check} size={20} />
          </span>
          <div className="aviso-texto">
            <p className="aviso-titulo">{aviso.titulo}</p>
            {aviso.mensaje && <p className="aviso-mensaje">{aviso.mensaje}</p>}
            {aviso.accion && (
              <button type="button" className="aviso-accion" onClick={aviso.accion.alPulsar}>
                {aviso.accion.texto}
              </button>
            )}
          </div>
          <BotonIcono icono={cerrar} aria-label="Cerrar aviso" onClick={onCerrar} />
        </div>
      )}
    </div>
  )
}
