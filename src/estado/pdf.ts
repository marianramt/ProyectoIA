/** PDF de texto (A5, Helvetica) sin dependencias: suficiente para llevar la lista al súper. */
export type LineaPdf = { texto: string; tam?: number; negrita?: boolean; x?: number; salto?: number }

const ANCHO = 420
const ALTO = 595
const MARGEN = 40

// WinAnsi cubre el español; lo que no exista se sustituye.
const escapar = (t: string) => t.replace(/–/g, '-').replace(/[^\x20-\xff]/g, '?').replace(/[\\()]/g, m => `\\${m}`)

export function crearPdf(lineas: LineaPdf[]): Blob {
  const paginas: string[] = []
  let cuerpo = ''
  let y = ALTO - MARGEN
  for (const l of lineas) {
    const salto = l.salto ?? 18
    if (y - salto < MARGEN) {
      paginas.push(cuerpo)
      cuerpo = ''
      y = ALTO - MARGEN
    }
    y -= salto
    cuerpo += `BT /${l.negrita ? 'F2' : 'F1'} ${l.tam ?? 10} Tf ${MARGEN + (l.x ?? 0)} ${y} Td (${escapar(l.texto)}) Tj ET\n`
  }
  paginas.push(cuerpo)

  const n = paginas.length
  const objetos = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    `<< /Type /Pages /Count ${n} /Kids [${paginas.map((_, i) => `${5 + i * 2} 0 R`).join(' ')}] >>`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>',
    ...paginas.flatMap((c, i) => [
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${ANCHO} ${ALTO}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${6 + i * 2} 0 R >>`,
      `<< /Length ${c.length} >>\nstream\n${c}endstream`,
    ]),
  ]
  let pdf = '%PDF-1.4\n'
  const posiciones = objetos.map((o, i) => {
    const pos = pdf.length
    pdf += `${i + 1} 0 obj\n${o}\nendobj\n`
    return pos
  })
  const xref = pdf.length
  pdf += `xref\n0 ${objetos.length + 1}\n0000000000 65535 f \n${posiciones.map(p => `${String(p).padStart(10, '0')} 00000 n \n`).join('')}`
  pdf += `trailer\n<< /Size ${objetos.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`
  // Un carácter = un byte (Latin-1), para que las posiciones del xref coincidan.
  return new Blob([Uint8Array.from(pdf, c => c.charCodeAt(0))], { type: 'application/pdf' })
}
