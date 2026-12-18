/** Icono monocromo que hereda el color del texto: usa el SVG del diseño como máscara. */
export function Icono({ src, size = 16 }: { src: string; size?: number }) {
  return (
    <span
      aria-hidden="true"
      className="icono"
      style={{ width: size, height: size, WebkitMaskImage: `url("${src}")`, maskImage: `url("${src}")` }}
    />
  )
}
