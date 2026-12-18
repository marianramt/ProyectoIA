import { useState } from 'react'
import { Banner } from '../componentes/Banner'
import { Boton } from '../componentes/Boton'
import { Encabezado } from '../componentes/Encabezado'
import { EstadoVacio } from '../componentes/EstadoVacio'
import { Icono } from '../componentes/Icono'
import { BarraResumen } from '../componentes/Semana'
import { SelectorSemana } from '../componentes/SelectorSemana'
import { formatoCompra, plural, porSeccion, textosSemana, type Articulo, type EstadoSemana, type SemanaResumida } from '../estado/semana'
import canasta from '../assets/canasta.svg'
import circulo from '../assets/circulo.svg'
import check from '../assets/check-circulo.svg'
import compartir from '../assets/compartir.svg'
import descargar from '../assets/descargar.svg'
import './PaginaLista.css'

type Props = {
  semana: number
  semanas: SemanaResumida[]
  onSemana: (n: number) => void
  onNueva: () => void
  articulos: Articulo[]
  platillos: number
  personas: number
  comprados: string[]
  enCasa: string[]
  cambio: EstadoSemana['ultimoCambio']
  onPersonas: (n: number) => void
  onComprado: (id: string) => void
  onEnCasa: (a: Articulo) => void
  onActualizar: () => void
  onDescargar: () => void
  onCompartir: () => void
  onRepetir: () => void
}

/** Pantallas 04, 04d, 05 y 06 (y 08, 08d, 15 y 17 en móvil). */
export function PaginaLista(p: Props) {
  const { articulos, platillos, personas, comprados, enCasa, cambio } = p
  const [marcandoCasa, setMarcandoCasa] = useState(false)

  const otras = p.semanas.length > 1
  const selector = <SelectorSemana semanas={p.semanas} activa={p.semana} dato={s => (s.articulos ? plural(s.articulos, 'artículo') : 'sin lista')} onElegir={p.onSemana} onNueva={p.onNueva} />

  if (!articulos.length)
    return (
      <div className="pantalla pantalla--columna">
        <Encabezado titulo="Lista del súper" detalle="Aún está vacía." />
        {otras && selector}
        <EstadoVacio alto icono={canasta} titulo="Tu lista se arma con tu plan" descripcion="Elige qué vas a comer en la semana y sumamos los ingredientes por ti, sin repetidos y por sección del súper.">
          <Boton conFlecha href="#/plan-semanal">Planear mi semana</Boton>
          {p.semana === 0 && <Boton variante="suave" onClick={p.onRepetir}>Repetir semana pasada</Boton>}
        </EstadoVacio>
      </div>
    )

  const casa = articulos.filter(a => enCasa.includes(a.ingrediente.id))
  const porComprar = articulos.filter(a => !enCasa.includes(a.ingrediente.id))
  const hechos = porComprar.filter(a => comprados.includes(a.ingrediente.id)).length
  const secciones = porSeccion(porComprar)
  const resumen = casa.length
    ? `${porComprar.length} por comprar · ${casa.length} ya ${casa.length === 1 ? 'lo tienes' : 'los tienes'} en casa`
    : `${plural(articulos.length, 'artículo')} · ${plural(hechos, 'comprado')}`

  const bloqueCasa = casa.length > 0 && (
    <Seccion key="casa" marca="✓" nombre="Ya lo tienes en casa" cuenta={`${plural(casa.length, 'artículo')} · no se compran`}>
      {casa.map(a => (
        <Fila key={a.ingrediente.id} articulo={a} detalle="Ya lo tienes · toca para volver a comprarlo" marcado onPulsar={() => p.onEnCasa(a)} />
      ))}
    </Seccion>
  )
  const bloques = secciones.map(({ seccion, articulos: suyos }) => (
    <Seccion key={seccion.id} marca={String(seccion.orden)} nombre={seccion.nombre} cuenta={plural(suyos.length, 'artículo')}>
      {suyos.map(a => (
        <Fila
          key={a.ingrediente.id}
          articulo={a}
          detalle={a.origen.join(' · ')}
          marcado={!marcandoCasa && comprados.includes(a.ingrediente.id)}
          onPulsar={() => (marcandoCasa ? p.onEnCasa(a) : p.onComprado(a.ingrediente.id))}
        />
      ))}
    </Seccion>
  ))
  const izquierda = secciones.filter(s => s.seccion.orden <= 2).length

  return (
    <div className="pantalla pantalla--columna">
      <Encabezado
        titulo="Lista del súper"
        detalle={cambio ? 'Actualízala.' : casa.length ? `${porComprar.length} por comprar.` : `${plural(articulos.length, 'artículo')}.`}
        detalleMovil={cambio ? 'Tu plan cambió. Actualízala.' : resumen}
      />
      {selector}
      <BarraResumen semana={textosSemana(p.semana).texto} detalle={cambio ? 'Desactualizada: tu plan cambió' : casa.length ? resumen : `${resumen} · ${plural(platillos, 'platillo')}`} personas={personas} onPersonas={p.onPersonas}>
        {cambio ? (
          <Boton variante="destacado" onClick={p.onActualizar}>Actualizar lista</Boton>
        ) : (
          <>
            <Boton variante="destacado" onClick={p.onDescargar}>Descargar PDF</Boton>
            <Boton variante="suave" onClick={p.onCompartir}>Compartir lista</Boton>
          </>
        )}
      </BarraResumen>
      {cambio ? (
        <Banner mensaje={`Tu plan cambió: ${cambio.de} → ${cambio.a}.`} accion="Actualizar lista" onAccion={p.onActualizar} />
      ) : (
        <div>
          <Boton variante="fantasma" aria-pressed={marcandoCasa} onClick={() => setMarcandoCasa(v => !v)}>
            {marcandoCasa ? 'Listo, ya marqué lo que tengo' : '¿Ya tienes algo en casa? Márcalo y no lo compras'}
          </Boton>
          {marcandoCasa && <p className="texto-ayuda lista-modo" role="status">Toca lo que ya tienes en casa.</p>}
        </div>
      )}
      <div className="lista-secciones">
        <div>{bloques.slice(0, izquierda)}{bloqueCasa}</div>
        <div>{bloques.slice(izquierda)}</div>
      </div>
      <div className="accion-fija">
        {cambio ? (
          <Boton onClick={p.onActualizar}>Actualizar lista</Boton>
        ) : (
          <>
            <Boton variante="suave" icono={compartir} onClick={p.onCompartir}>Compartir</Boton>
            <Boton icono={descargar} onClick={p.onDescargar}>Descargar PDF</Boton>
          </>
        )}
      </div>
    </div>
  )
}

function Seccion({ marca, nombre, cuenta, children }: { marca: string; nombre: string; cuenta: string; children: React.ReactNode }) {
  return (
    <section className="seccion-super" aria-label={nombre}>
      <header>
        <span className="seccion-super-orden" aria-hidden="true">{marca}</span>
        <h2>{nombre}</h2>
        <span>{cuenta}</span>
      </header>
      <ul>{children}</ul>
    </section>
  )
}

/** ItemLista / Fila: toda la fila marca o desmarca. */
function Fila({ articulo, detalle, marcado, onPulsar }: { articulo: Articulo; detalle: string; marcado: boolean; onPulsar: () => void }) {
  return (
    <li>
      <label className={`item-lista${marcado ? ' is-marcado' : ''}`}>
        <input type="checkbox" checked={marcado} onChange={onPulsar} />
        <span className="item-lista-marca"><Icono src={marcado ? check : circulo} size={20} /></span>
        <span className="item-lista-datos">
          <span className="item-lista-nombre">{articulo.ingrediente.nombre}</span>
          <span>{detalle}</span>
        </span>
        <span className="item-lista-cantidad">{formatoCompra(articulo.cantidad, articulo.ingrediente.unidad_base)}</span>
      </label>
    </li>
  )
}
