import './LineaDato.css'

/** Línea / Dato (Figma «Línea / Dato_example»): texto · dato secundario. Sin estados interactivos. */
export function LineaDato({ texto, dato }: { texto: string; dato: string }) {
  return (
    <li className="linea-dato">
      <span>{texto}</span>
      <span className="linea-dato-secundario">{dato}</span>
    </li>
  )
}
