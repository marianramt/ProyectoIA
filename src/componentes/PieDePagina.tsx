import './PieDePagina.css'

export type EnlacePie = { texto: string; href: string }

type Props = {
  leyenda: string
  enlaces: EnlacePie[]
}

/** Pie de página del sitio: solo enlaces de información; la navegación vive arriba. */
export function PieDePagina({ leyenda, enlaces }: Props) {
  return (
    <footer className="pie">
      <div className="pie-contenido">
        <p className="pie-leyenda">{leyenda}</p>
        <nav aria-label="Información">
          <ul className="pie-enlaces">
            {enlaces.map(e => (
              <li key={e.href}>
                <a href={e.href}>{e.texto}</a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  )
}
