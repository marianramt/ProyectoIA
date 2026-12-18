import { useRef } from 'react'
import { Icono } from './Icono'
import buscar from '../assets/buscar.svg'

/** Input / Buscador: filtra mientras se escribe; el botón lleva el foco al campo. */
export function Buscador({ etiqueta, valor, onCambio }: { etiqueta: string; valor: string; onCambio: (v: string) => void }) {
  const ref = useRef<HTMLInputElement>(null)
  return (
    <form className="buscador" role="search" onSubmit={e => { e.preventDefault(); ref.current?.focus() }}>
      <input ref={ref} type="search" aria-label={etiqueta} placeholder={etiqueta} value={valor} onChange={e => onCambio(e.target.value)} />
      <button type="submit" aria-label="Buscar"><Icono src={buscar} size={18} /></button>
    </form>
  )
}
