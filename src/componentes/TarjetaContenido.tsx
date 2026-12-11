import './TarjetaContenido.css'

export type Metadato = {
  /** URL del SVG del icono (15 × 15). */
  icono: string
  texto: string
}

type Props = {
  titulo: string
  href: string
  metadatos: Metadato[]
  imagenUrl?: string
  /** Menú que se está viendo (prop «Seleccionada»): borde primary 2 px y aria-current. */
  seleccionada?: boolean
}

/**
 * Tarjeta de contenido / Compacta. Solo para menús prearmados y colecciones
 * (las recetas usan Receta / Tarjeta).
 * Prop Seleccionada (borde primary 2 px).
 * Estados: Default · Hover (muted-hover + Sombra/Flotante) · Presionado (muted-pressed) · Foco (ring 2 px).
 */
export function TarjetaContenido({ titulo, href, metadatos, imagenUrl, seleccionada = false }: Props) {
  return (
    <a
      href={href}
      className={`tarjeta-contenido${seleccionada ? ' is-seleccionada' : ''}`}
      aria-current={seleccionada ? 'true' : undefined}
    >
      <span className="tarjeta-contenido-foto" aria-hidden="true">
        {imagenUrl && <img src={imagenUrl} alt="" />}
      </span>
      <span className="tarjeta-contenido-columna">
        <span className="tarjeta-contenido-titulo">{titulo}</span>
        <span className="tarjeta-contenido-metadatos">
          {metadatos.map(m => (
            <span key={m.texto} className="metadato">
              <img src={m.icono} alt="" width={15} height={15} />
              {m.texto}
            </span>
          ))}
        </span>
      </span>
    </a>
  )
}
