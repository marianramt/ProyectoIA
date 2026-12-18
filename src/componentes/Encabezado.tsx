import type { ReactNode } from 'react'
import { Breadcrumb, type Miga } from './Breadcrumb'
import { Icono } from './Icono'
import volver from '../assets/chevron-izquierda.svg'
import './Encabezado.css'

type Props = {
  /** En móvil se reemplaza por un botón para volver al nivel anterior. */
  migas?: Miga[]
  etiqueta?: string
  titulo: string
  /** Segunda parte del título: gris en escritorio, subtítulo en móvil. */
  detalle?: string
  detalleMovil?: string
  children?: ReactNode
}

/** Encabezado de pantalla: etiqueta de paso y título en dos tonos. */
export function Encabezado({ migas, etiqueta, titulo, detalle, detalleMovil, children }: Props) {
  const anterior = migas?.filter(m => m.href).at(-1)
  return (
    <header className="encabezado">
      {migas && <Breadcrumb migas={migas} />}
      {anterior && (
        <a className="encabezado-volver" href={anterior.href} aria-label={`Volver a ${anterior.texto}`}>
          <Icono src={volver} size={24} />
        </a>
      )}
      {etiqueta && <p className="etiqueta">{etiqueta}</p>}
      <h1 className="encabezado-titulo">
        {titulo}
        <span className="encabezado-punto">. </span>
        {detalle && <span className={`encabezado-detalle${detalleMovil ? ' solo-escritorio' : ''}`}>{detalle}</span>}
        {detalleMovil && <span className="encabezado-detalle solo-movil">{detalleMovil}</span>}
      </h1>
      {children}
    </header>
  )
}

/** Encabezado de sección / Grande: título y acción opcional a la derecha. */
export function EncabezadoSeccion({ id, titulo, accion }: { id?: string; titulo: string; accion?: ReactNode }) {
  return (
    <div className="encabezado-seccion-fila">
      <h2 id={id} className="encabezado-seccion">
        {titulo}
      </h2>
      {accion}
    </div>
  )
}
