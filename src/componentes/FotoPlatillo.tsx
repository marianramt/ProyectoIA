import './FotoPlatillo.css'

// Una foto por receta, con el mismo id: assets/platillos/<id>.jpg (960 px) y 480/<id>.jpg.
const GRANDES = import.meta.glob<string>('../assets/platillos/*.jpg', { eager: true, import: 'default', query: '?url' })
const CHICAS = import.meta.glob<string>('../assets/platillos/480/*.jpg', { eager: true, import: 'default', query: '?url' })

type Props = {
  receta?: string
  /** Ancho aproximado en pantalla, para bajar solo la foto necesaria. */
  ancho?: string
}

/** Foto del platillo; llena a su contenedor. Es decorativa: el nombre siempre va junto. */
export function FotoPlatillo({ receta, ancho = '360px' }: Props) {
  const grande = GRANDES[`../assets/platillos/${receta}.jpg`]
  const chica = CHICAS[`../assets/platillos/480/${receta}.jpg`]
  if (!grande) return null
  return <img className="foto-platillo" src={grande} srcSet={chica && `${chica} 480w, ${grande} 960w`} sizes={ancho} alt="" loading="lazy" decoding="async" />
}
