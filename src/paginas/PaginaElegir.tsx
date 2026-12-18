import { Boton } from '../componentes/Boton'
import { ExploradorRecetas } from '../componentes/ExploradorRecetas'
import { Progreso } from '../componentes/Semana'
import { PRINCIPALES, recetaPorId, type Receta, type TiempoComida } from '../entidades'
import { clave, conArticulo, diaDe, esPara, ingredientesDe, textoTiempo, type Articulo, type Comidas } from '../estado/semana'

type Props = {
  dia: number
  semana: number
  tiempo: TiempoComida
  comidas: Comidas | null
  personas: number
  lista: Articulo[]
  recetas: Receta[]
  /** Ya hizo la compra: primero lo que no pide volver al súper (S1-01-02). */
  compraHecha: boolean
  /** Eligiendo platillo por platillo: cuántos lleva. */
  avance?: { hechas: number; total: number }
  guardadas: string[]
  onGuardar: (r: Receta) => void
  onElegir: (r: Receta) => void
  onCompletar: () => void
  hrefVolver: string
}

/** Elegir o cambiar un platillo: se toca una receta y listo. */
export function PaginaElegir({ dia, semana, tiempo, comidas, personas, lista, recetas, compraHecha, avance, guardadas, onGuardar, onElegir, onCompletar, hrefVolver }: Props) {
  const d = diaDe(dia, semana)
  const cuando = semana ? `${d.nombre} ${d.fecha}` : d.nombre
  const actual = comidas?.[clave(dia, tiempo)]?.receta ? recetaPorId(comidas[clave(dia, tiempo)].receta!) : undefined
  const enPlan = new Set(Object.values(comidas ?? {}).map(c => c.receta))
  const faltantes = (r: Receta) => ingredientesDe(r.id).filter(i => !lista.some(a => a.ingrediente.id === i.ingrediente_id)).length
  const nuevas = recetas.filter(r => r.id !== actual?.id && esPara(r, tiempo)).sort((a, b) => Number(enPlan.has(a.id)) - Number(enPlan.has(b.id)) || faltantes(a) - faltantes(b))
  const sinCompra = nuevas.filter(r => !faltantes(r))
  const conLoComprado = compraHecha && sinCompra.length > 0
  const sugeridas = (conLoComprado ? sinCompra : nuevas).slice(0, 4)

  // S1-03-02: parecidas a lo que ya está en el plan, que todavía no elige.
  const gusto = actual ?? recetaPorId(Object.values(comidas ?? {}).find(c => c.receta && esPara(recetaPorId(c.receta)!, tiempo))?.receta ?? '')
  const principales = new Set(gusto ? PRINCIPALES[gusto.id].split(' · ') : [])
  const parecidas = gusto
    ? nuevas.filter(r => !enPlan.has(r.id) && !sugeridas.includes(r) && (r.categoria_id === gusto.categoria_id || PRINCIPALES[r.id].split(' · ').some(p => principales.has(p)))).slice(0, 4)
    : []

  return (
    <ExploradorRecetas
      recetas={recetas}
      personas={personas}
      lista={lista}
      sugeridas={{ titulo: conLoComprado ? 'Con lo que ya compraste' : 'Te sugerimos', recetas: sugeridas }}
      parecidas={gusto && { titulo: `Si te gustó ${gusto.nombre}, prueba`, recetas: parecidas.length >= 3 ? parecidas : [] }}
      plegado
      guardadas={guardadas}
      onGuardar={onGuardar}
      onElegir={onElegir}
      encabezado={sin => (
        <header className="guiado-cabeza">
          {avance && <div className="progreso-guiado"><Progreso texto={`${avance.hechas} de ${avance.total} comidas`} valor={avance.hechas} total={avance.total} /></div>}
          <h1>{actual ? `Cambia ${conArticulo(tiempo)} del ${cuando}` : `${textoTiempo(tiempo)} del ${cuando}`}</h1>
          <p>{sin ? `${sin}.` : actual ? `Ahora tienes ${actual.nombre}. Toca otra receta para cambiarla.` : 'Toca la receta que se te antoje.'}</p>
          <div className="guiado-acciones">
            <Boton variante="fantasma" href={hrefVolver}>{avance ? 'Seguir después' : 'Volver'}</Boton>
            {avance && <Boton variante="suave" onClick={onCompletar}>Llenar el resto por mí</Boton>}
          </div>
        </header>
      )}
    />
  )
}
