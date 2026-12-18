import './Cifras.css'

/** Cifra (Figma «Cifra_example»): la primera va destacada. */
export function Cifras({ cifras }: { cifras: { valor: string; texto: string }[] }) {
  return (
    <dl className="cifras">
      {cifras.map((c, i) => (
        <div key={c.texto} className={i === 0 ? 'is-destacada' : ''}>
          <dt>{c.texto}</dt>
          <dd>{c.valor}</dd>
        </div>
      ))}
    </dl>
  )
}
