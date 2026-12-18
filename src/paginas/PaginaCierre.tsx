import { Boton } from '../componentes/Boton'
import { Encabezado } from '../componentes/Encabezado'
import { EstadoVacio } from '../componentes/EstadoVacio'
import { BarraResumen, DiasSemana, Progreso } from '../componentes/Semana'
import { INGREDIENTES, SEMANA } from '../entidades'
import { comidasDelDia, ingredientesDe, plural, resumenPlan, type Comidas } from '../estado/semana'
import check from '../assets/check-circulo.svg'

type Props = { comidas: Comidas; personas: number; onPersonas: (n: number) => void; onArmar: () => void; onRepetir: () => void }

/** Pantallas «10b · Cierre de semana» y «11b · móvil». */
export function PaginaCierre({ comidas, personas, onPersonas, onArmar, onRepetir }: Props) {
  const plan = resumenPlan(comidas)
  const pendientes = Object.values(comidas).filter(c => c.receta && !c.cocinado)
  const sobrantes = INGREDIENTES.filter(i => pendientes.some(c => ingredientesDe(c.receta!).some(x => x.ingrediente_id === i.id))).map(i => i.nombre.toLowerCase())
  const resumenSobras = sobrantes.length
    ? `Te ${sobrantes.length === 1 ? 'sobró' : 'sobraron'} ${plural(sobrantes.length, 'ingrediente')}`
    : 'No te sobró nada'
  const muestra = sobrantes.slice(0, 4)
  const estado = (dia: number) => {
    const faltan = comidasDelDia(comidas, dia).filter(c => c.comida?.receta && !c.comida.cocinado).length
    return faltan ? `${faltan === 1 ? 'Falta' : 'Faltan'} ${faltan}` : 'Cocinado'
  }
  const buena = plan.cocinadas >= plan.enCasa / 2
  return (
    <div className="pantalla pantalla--columna">
      <Encabezado etiqueta="Domingo 13 · fin de semana" titulo={`Cocinaste ${plan.cocinadas} de ${plan.enCasa}`} detalle={buena ? 'Buena semana.' : 'La próxima será mejor.'} detalleMovil={`${resumenSobras}.`} />
      <Progreso texto={`${plan.cocinadas} de ${plan.enCasa} comidas en casa cocinadas`} valor={plan.cocinadas} total={plan.enCasa} />
      <BarraResumen detalle={`${resumenSobras}${muestra.length ? `: ${muestra.join(', ')}${sobrantes.length > muestra.length ? '…' : ''}` : ''}`} personas={personas} onPersonas={onPersonas} />
      <div className="solo-escritorio"><DiasSemana comidas={comidas} estadoDe={estado} /></div>
      <EstadoVacio icono={check} titulo={`¿Armamos la semana del ${SEMANA.siguiente}?`} descripcion="Planea ahora y llega al súper con la lista hecha.">
        <Boton conFlecha className="solo-escritorio" onClick={onArmar}>Armar la próxima semana</Boton>
        <Boton variante="suave" onClick={onRepetir}>Repetir esta semana</Boton>
      </EstadoVacio>
      <div className="accion-fija"><Boton conFlecha onClick={onArmar}>Armar la próxima semana</Boton></div>
    </div>
  )
}
