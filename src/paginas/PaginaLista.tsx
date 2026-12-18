import { useState } from 'react'
import { Banner } from '../componentes/Banner'
import { Boton } from '../componentes/Boton'
import { Encabezado } from '../componentes/Encabezado'
import { EstadoVacio } from '../componentes/EstadoVacio'
import { Icono } from '../componentes/Icono'
import { BarraResumen } from '../componentes/Semana'
import { SelectorSemana } from '../componentes/SelectorSemana'
import { useEsMovil } from '../componentes/useEsMovil'
import { SEMANA } from '../entidades'
import { formatoCompra, plural, porSeccion, textosSemana, type Articulo, type EstadoSemana, type SemanaResumida } from '../estado/semana'
import canasta from '../assets/canasta.svg'
import chevron from '../assets/chevron-derecha.svg'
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
  /** Aceite, sal y limón: se revisan en casa y no cuentan como artículos. */
  basicos: Articulo[]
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
  const esMovil = useEsMovil()
  const { articulos, basicos, platillos, personas, comprados, enCasa, cambio } = p

  const otras = p.semanas.length > 1
  const selector = <SelectorSemana semanas={p.semanas} activa={p.semana} dato={s => (s.articulos ? plural(s.articulos, 'artículo') : 'sin lista')} onElegir={p.onSemana} onNueva={p.onNueva} />

  if (!articulos.length)
    return (
      <div className="pantalla pantalla--columna">
        <Encabezado titulo="Lista del súper" detalle="Aún está vacía." />
        {otras && selector}
        <EstadoVacio alto icono={canasta} titulo="Tu lista se arma con tu plan" descripcion="Elige qué vas a comer en la semana y sumamos los ingredientes por ti, sin repetidos y por sección del súper.">
          <Boton conFlecha href="#/plan-semanal">Planear mi semana</Boton>
          {(p.semana === 0 || p.semana === SEMANA.propuesta) && <Boton variante="suave" onClick={p.onRepetir}>Repetir semana pasada</Boton>}
        </EstadoVacio>
      </div>
    )

  const casa = [...articulos, ...basicos].filter(a => enCasa.includes(a.ingrediente.id))
  const porComprar = articulos.filter(a => !enCasa.includes(a.ingrediente.id))
  const hechos = porComprar.filter(a => comprados.includes(a.ingrediente.id)).length
  const secciones = porSeccion([...porComprar, ...basicos.filter(a => !enCasa.includes(a.ingrediente.id))])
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
    <Seccion key={seccion.id} marca={String(seccion.orden)} nombre={seccion.nombre} cuenta={seccion.nota ?? plural(suyos.length, 'artículo')}>
      {suyos.map(a => (
        <Fila
          key={a.ingrediente.id}
          articulo={a}
          marcado={comprados.includes(a.ingrediente.id)}
          onPulsar={() => p.onComprado(a.ingrediente.id)}
          onYaLoTengo={cambio || comprados.includes(a.ingrediente.id) ? undefined : () => p.onEnCasa(a)}
        />
      ))}
    </Seccion>
  ))
  // Dos columnas parejas: a la izquierda lo fresco y los básicos.
  const aLaIzquierda = (i: number) => [1, 2, 5].includes(secciones[i].seccion.orden)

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
            <Boton icono={descargar} onClick={p.onDescargar}>Descargar PDF</Boton>
            <Boton variante="suave" onClick={p.onCompartir}>Compartir lista</Boton>
          </>
        )}
      </BarraResumen>
      {cambio ? (
        <Banner mensaje={`Tu plan cambió: ${cambio.de} → ${cambio.a}.`} accion="Actualizar lista" onAccion={p.onActualizar} />
      ) : (
        <>
          <p className="texto-ayuda solo-escritorio">¿Ya tienes algo en casa? Toca «Ya lo tengo» y sale de tu compra.</p>
          <p className="texto-ayuda solo-movil">¿Ya tienes algo? Toca «Ya lo tengo» y no lo compras.</p>
        </>
      )}
      <div className="lista-secciones">
        {esMovil ? (
          <div>{bloques}{bloqueCasa}</div>
        ) : (
          <>
            <div>{bloques.filter((_, i) => aLaIzquierda(i))}{bloqueCasa}</div>
            <div>{bloques.filter((_, i) => !aLaIzquierda(i))}</div>
          </>
        )}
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

/** ItemLista / Fila: toda la fila marca o desmarca, menos sus dos botones. */
function Fila({ articulo, detalle, marcado, onPulsar, onYaLoTengo }: { articulo: Articulo; detalle?: string; marcado: boolean; onPulsar: () => void; onYaLoTengo?: () => void }) {
  const esMovil = useEsMovil()
  const [abierto, setAbierto] = useState(false)
  const { ingrediente, origen } = articulo
  const platillos = origen.join(' · ')
  // La sal y el aceite van en casi todo: enumerarlos no ayuda.
  const resumido = origen.length > (esMovil ? 1 : ingrediente.seccion_id === 'basicos' ? 4 : Infinity)
  return (
    <li className={`item-lista${marcado ? ' is-marcado' : ''}`}>
      <label className="item-lista-toque">
        <input type="checkbox" checked={marcado} onChange={onPulsar} />
        <span className="item-lista-marca"><Icono src={marcado ? check : circulo} size={20} /></span>
        <span className="item-lista-nombre">{ingrediente.nombre}</span>
      </label>
      <span className="item-lista-cantidad">{formatoCompra(articulo.cantidad, ingrediente)}</span>
      <span className="item-lista-detalle">
        {detalle ?? (resumido ? (
          <button type="button" aria-expanded={abierto} onClick={() => setAbierto(v => !v)}>{abierto ? platillos : `Para ${origen.length} platillos`}<Icono src={chevron} size={16} /></button>
        ) : platillos)}
      </span>
      {onYaLoTengo && <button type="button" className="item-lista-tengo" aria-label={`Ya lo tengo: ${ingrediente.nombre}`} onClick={onYaLoTengo}>Ya lo tengo</button>}
    </li>
  )
}
