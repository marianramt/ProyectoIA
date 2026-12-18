import { useId } from 'react'
import iconoCheck from '../assets/check.svg'
import type { Dieta } from '../entidades'
import '../paginas/PaginaPerfil.css'

const ALIMENTOS = ['Gluten', 'Lácteos', 'Huevo', 'Nueces', 'Mariscos']
const DIETAS: { valor: Dieta; texto: string }[] = [
  { valor: 'sin-restriccion', texto: 'Sin restricción' },
  { valor: 'vegetariana', texto: 'Vegetariana' },
  { valor: 'vegana', texto: 'Vegana' },
]

type Datos = { evita: string[]; dieta: Dieta }

/** Lo elegido en corto: «Sin lácteos · Vegetariana». */
export const resumenPreferencias = ({ evita, dieta }: Datos) =>
  [evita.length && `Sin ${evita.join(', ').toLowerCase()}`, dieta !== 'sin-restriccion' && DIETAS.find(d => d.valor === dieta)!.texto].filter(Boolean).join(' · ')

/** Alergias y dieta: las mismas preguntas en «Tu casa» y en «Mi perfil». */
export function Preferencias({ evita, dieta, onCambio }: Datos & { onCambio: (p: Partial<Datos>) => void }) {
  const uid = useId()
  const alternar = (a: string) => onCambio({ evita: evita.includes(a) ? evita.filter(x => x !== a) : [...evita, a] })
  return (
    <>
      <fieldset className="perfil-seccion">
        <legend className="perfil-pregunta">¿Alguien en casa evita algún alimento?</legend>
        <p className="perfil-subtexto">Elige todos los que apliquen.</p>
        <div className="perfil-opciones">
          {ALIMENTOS.map(a => {
            const marcado = evita.includes(a)
            return (
              <label key={a} className="opcion">
                <input type="checkbox" className="opcion-input" checked={marcado} onChange={() => alternar(a)} />
                <span className="casilla" aria-hidden="true">
                  {marcado && <img src={iconoCheck} alt="" width={14} height={14} />}
                </span>
                <span className="opcion-texto">{a}</span>
              </label>
            )
          })}
        </div>
      </fieldset>

      <fieldset className="perfil-seccion">
        <legend className="perfil-pregunta">¿Siguen alguna dieta?</legend>
        <div className="perfil-opciones">
          {DIETAS.map(d => (
            <label key={d.valor} className="opcion">
              <input
                type="radio"
                name={uid}
                className="opcion-input"
                checked={dieta === d.valor}
                onChange={() => onCambio({ dieta: d.valor })}
              />
              <span className="radio" aria-hidden="true" />
              <span className="opcion-texto">{d.texto}</span>
            </label>
          ))}
        </div>
      </fieldset>
    </>
  )
}
