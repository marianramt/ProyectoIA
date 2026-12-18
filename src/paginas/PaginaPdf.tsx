import { Boton } from '../componentes/Boton'
import { SEMANA } from '../entidades'
import { formatoCompra, plural, porSeccion, type Articulo } from '../estado/semana'
import './PaginaLista.css'

/** Pantalla «09 · PDF descargado»: el mismo contenido que el archivo. */
export function PaginaPdf({ articulos, personas }: { articulos: Articulo[]; personas: number }) {
  return (
    <div className="pantalla pantalla--columna">
      <article className="hoja-pdf">
        <h1>Lista del súper</h1>
        <p>{SEMANA.textoLargo} · {plural(personas, 'persona')} · {plural(articulos.length, 'artículo')}</p>
        {porSeccion(articulos).map(({ seccion, articulos: suyos }) => (
          <section key={seccion.id}>
            <h2 className="etiqueta">{seccion.orden}. {seccion.nombre}</h2>
            <ul>
              {suyos.map(a => (
                <li key={a.ingrediente.id}>
                  <strong>{formatoCompra(a.cantidad, a.ingrediente.unidad_base)}</strong>
                  {a.ingrediente.nombre}
                </li>
              ))}
            </ul>
          </section>
        ))}
        <p>Si cambias tu plan, descárgala de nuevo.</p>
      </article>
      <div className="centrado"><Boton variante="suave" href="#/lista-super">Volver a la lista</Boton></div>
    </div>
  )
}
