import { useEffect, useId, useRef, useState } from 'react'
import iconoCheck from '../assets/check.svg'
import spinner from '../assets/spinner.svg'
import { SelectorCantidad } from '../componentes/SelectorCantidad'
import type { Dieta } from '../entidades'
import './PaginaPerfil.css'

export type { Dieta }

/** Subconjunto editable de la entidad Usuaria (ENT.01) en el formulario de perfil. */
export type Perfil = {
  nombre: string
  usuario: string
  correo: string
  evita: string[]
  dieta: Dieta
  noGusta: string
  /** Usuaria.personas_por_defecto */
  personas: number
}

const ALIMENTOS = ['Gluten', 'Lácteos', 'Huevo', 'Nueces', 'Mariscos']
const DIETAS: { valor: Dieta; texto: string }[] = [
  { valor: 'sin-restriccion', texto: 'Sin restricción' },
  { valor: 'vegetariana', texto: 'Vegetariana' },
  { valor: 'vegana', texto: 'Vegana' },
]

type CampoTexto = 'nombre' | 'usuario' | 'correo'

function validar(campo: CampoTexto, valor: string): string | null {
  const v = valor.trim()
  if (campo === 'nombre') {
    if (!v) return 'Escribe tu nombre.'
    if (v.length > 40) return 'Usa 40 caracteres o menos.'
  }
  if (campo === 'usuario') {
    if (!v) return 'Elige un nombre de usuario.'
    if (!/^[a-z0-9._]{3,20}$/i.test(v)) return 'De 3 a 20 caracteres: letras, números, punto o guion bajo.'
  }
  if (campo === 'correo') {
    if (!v) return 'Escribe tu correo.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return 'Revisa el formato, por ejemplo nombre@correo.com.'
  }
  return null
}

type CampoProps = {
  id: string
  etiqueta: string
  valor: string
  onCambio: (v: string) => void
  onSalir: () => void
  error: string | null
  ayuda?: string
  prefijo?: string
  placeholder?: string
  type?: string
  autoComplete?: string
  inputRef?: React.Ref<HTMLInputElement>
}

/** Campo_example: Default · Hover · Foco · Deshabilitado × Válido | Error. */
function Campo({ id, etiqueta, valor, onCambio, onSalir, error, ayuda, prefijo, placeholder, type = 'text', autoComplete, inputRef }: CampoProps) {
  const idAyuda = `${id}-ayuda`
  return (
    <div className={`campo${error ? ' is-error' : ''}`}>
      <label htmlFor={id} className="campo-etiqueta">
        {etiqueta}
      </label>
      <div className="campo-caja">
        {prefijo && <span className="campo-prefijo" aria-hidden="true">{prefijo}</span>}
        <input
          ref={inputRef}
          id={id}
          type={type}
          value={valor}
          placeholder={placeholder}
          autoComplete={autoComplete}
          spellCheck={false}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || ayuda ? idAyuda : undefined}
          onChange={e => onCambio(e.target.value)}
          onBlur={onSalir}
        />
      </div>
      {(error || ayuda) && (
        <p id={idAyuda} className="campo-ayuda">
          {error ?? ayuda}
        </p>
      )}
    </div>
  )
}

type Props = {
  perfil: Perfil
  onGuardar: (p: Perfil) => void
  onCancelar: () => void
}

export function PaginaPerfil({ perfil, onGuardar, onCancelar }: Props) {
  const [borrador, setBorrador] = useState<Perfil>(perfil)
  const [tocados, setTocados] = useState<Record<CampoTexto, boolean>>({ nombre: false, usuario: false, correo: false })
  const [guardando, setGuardando] = useState(false)
  const refs = {
    nombre: useRef<HTMLInputElement>(null),
    usuario: useRef<HTMLInputElement>(null),
    correo: useRef<HTMLInputElement>(null),
  }
  const uid = useId()

  // Si el perfil guardado cambia desde fuera, el borrador se sincroniza.
  useEffect(() => setBorrador(perfil), [perfil])

  // Guard del Campo: no mostrar Error hasta que se haya salido del campo (o se intente guardar).
  const errorDe = (c: CampoTexto) => (tocados[c] ? validar(c, borrador[c]) : null)
  const set = <K extends keyof Perfil>(k: K, v: Perfil[K]) => setBorrador(b => ({ ...b, [k]: v }))

  const alternarAlimento = (a: string) =>
    set('evita', borrador.evita.includes(a) ? borrador.evita.filter(x => x !== a) : [...borrador.evita, a])

  const enviar = (e: React.FormEvent) => {
    e.preventDefault()
    if (guardando) return
    setTocados({ nombre: true, usuario: true, correo: true })
    const primerError = (['nombre', 'usuario', 'correo'] as CampoTexto[]).find(c => validar(c, borrador[c]))
    if (primerError) {
      refs[primerError].current?.focus()
      return
    }
    setGuardando(true)
    // Simula la petición al servidor (Cargando conserva el ancho del botón).
    setTimeout(() => {
      onGuardar({
        ...borrador,
        nombre: borrador.nombre.trim(),
        usuario: borrador.usuario.trim(),
        correo: borrador.correo.trim(),
        noGusta: borrador.noGusta.trim(),
      })
      setGuardando(false)
    }, 700)
  }

  const cancelar = () => {
    setBorrador(perfil)
    setTocados({ nombre: false, usuario: false, correo: false })
    onCancelar()
  }

  return (
    <div className="perfil">
      <header className="perfil-encabezado">
        <p className="etiqueta solo-movil">Tu perfil</p>
        <h1 className="perfil-titulo">
          Mi perfil<b className="solo-escritorio">.</b> <span className="solo-escritorio">Tus datos y preferencias.</span>
        </h1>
      </header>

      <form className="perfil-formulario" onSubmit={enviar} noValidate>
        <section className="perfil-tarjeta perfil-tarjeta--datos" aria-labelledby={`${uid}-datos`}>
          <h2 id={`${uid}-datos`} className="perfil-tarjeta-titulo">
            Datos de la cuenta
          </h2>
          <Campo
            id={`${uid}-nombre`}
            etiqueta="Nombre"
            valor={borrador.nombre}
            onCambio={v => set('nombre', v)}
            onSalir={() => setTocados(t => ({ ...t, nombre: true }))}
            error={errorDe('nombre')}
            ayuda="Así te saludamos en la app."
            autoComplete="name"
            inputRef={refs.nombre}
          />
          <Campo
            id={`${uid}-usuario`}
            etiqueta="Nombre de usuario"
            valor={borrador.usuario}
            onCambio={v => set('usuario', v)}
            onSalir={() => setTocados(t => ({ ...t, usuario: true }))}
            error={errorDe('usuario')}
            ayuda="Se ve cuando compartes una colección."
            prefijo="@"
            autoComplete="username"
            inputRef={refs.usuario}
          />
          <Campo
            id={`${uid}-correo`}
            etiqueta="Correo electrónico"
            valor={borrador.correo}
            onCambio={v => set('correo', v)}
            onSalir={() => setTocados(t => ({ ...t, correo: true }))}
            error={errorDe('correo')}
            ayuda="Te enviamos aquí tu lista del súper."
            type="email"
            autoComplete="email"
            placeholder="nombre@correo.com"
            inputRef={refs.correo}
          />
        </section>

        <section className="perfil-tarjeta" aria-labelledby={`${uid}-preferencias`}>
        <div className="perfil-seccion">
          <h2 id={`${uid}-preferencias`} className="perfil-tarjeta-titulo">Preferencias de comida</h2>
          <p className="perfil-subtexto">Con esto ajustamos tus sugerencias y tu lista del súper.</p>
        </div>

        <div className="perfil-seccion">
          <h3 className="perfil-pregunta">¿Para cuántas personas cocinan?</h3>
          <div className="perfil-personas">
            <SelectorCantidad etiqueta="Personas" valor={borrador.personas} onCambio={v => set('personas', v)} />
          </div>
          <p className="perfil-subtexto">Ajusta las cantidades de cada receta.</p>
        </div>

        <fieldset className="perfil-seccion">
          <legend className="perfil-pregunta">¿Alguien en casa evita algún alimento?</legend>
          <p className="perfil-subtexto">Elige todos los que apliquen.</p>
          <div className="perfil-opciones">
            {ALIMENTOS.map(a => {
              const marcado = borrador.evita.includes(a)
              return (
                <label key={a} className="opcion">
                  <input type="checkbox" className="opcion-input" checked={marcado} onChange={() => alternarAlimento(a)} />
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
                  name={`${uid}-dieta`}
                  className="opcion-input"
                  checked={borrador.dieta === d.valor}
                  onChange={() => set('dieta', d.valor)}
                />
                <span className="radio" aria-hidden="true" />
                <span className="opcion-texto">{d.texto}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <Campo
          id={`${uid}-nogusta`}
          etiqueta="¿Algo que no les guste?"
          valor={borrador.noGusta}
          onCambio={v => set('noGusta', v)}
          onSalir={() => {}}
          error={null}
          ayuda="Lo quitamos de tus sugerencias."
          placeholder="Ej. cilantro, hígado"
        />
        </section>

        <div className="perfil-acciones">
          <button type="button" className="boton boton--fantasma" onClick={cancelar} disabled={guardando}>
            Cancelar
          </button>
          <button
            type="submit"
            className="boton boton--principal"
            aria-disabled={guardando || undefined}
            aria-busy={guardando || undefined}
          >
            {guardando && <img className="boton-spinner" src={spinner} alt="" width={16} height={16} />}
            {guardando ? 'Guardando…' : 'Guardar cambios'}
          </button>
        </div>
      </form>
    </div>
  )
}
