import type { Alergeno, Categoria, EtiquetaDieta, Ingrediente, MenuPrearmado, MenuReceta, PasoReceta, Receta, RecetaIngrediente, SeccionSuper, TiempoComida, Unidad } from './tipos'

/* Datos de ejemplo del JTBD-01. Se sustituirán por la API. */

/* ---------- Semana en curso ---------- */

const ahora = new Date()
/** 1 = lunes … 7 = domingo. */
const hoy = ((ahora.getDay() + 6) % 7) + 1

export const SEMANA = {
  /** Lunes de la semana en curso; las siguientes se calculan a partir de aquí. */
  lunes: [ahora.getFullYear(), ahora.getMonth(), ahora.getDate() - hoy + 1] as const,
  hoy,
  /** Semana que se propone planear: desde el viernes, la próxima. */
  propuesta: hoy >= 5 ? 1 : 0,
}

export const DIAS = [
  { n: 1, corto: 'Lun', nombre: 'lunes' },
  { n: 2, corto: 'Mar', nombre: 'martes' },
  { n: 3, corto: 'Mié', nombre: 'miércoles' },
  { n: 4, corto: 'Jue', nombre: 'jueves' },
  { n: 5, corto: 'Vie', nombre: 'viernes' },
  { n: 6, corto: 'Sáb', nombre: 'sábado' },
  { n: 7, corto: 'Dom', nombre: 'domingo' },
] as const

export const TIEMPOS: { id: TiempoComida; nombre: string }[] = [
  { id: 'desayuno', nombre: 'Desayuno' },
  { id: 'comida', nombre: 'Comida' },
  { id: 'cena', nombre: 'Cena' },
]

/* ---------- Catálogos ---------- */

export const CATEGORIAS: Categoria[] = [
  { id: 'guisados', nombre: 'Guisado', slug: 'guisados' },
  { id: 'desayunos', nombre: 'Desayuno', slug: 'desayunos' },
  { id: 'sopas', nombre: 'Sopa', slug: 'sopas' },
  { id: 'caldos', nombre: 'Caldo', slug: 'caldos' },
  { id: 'antojitos', nombre: 'Antojito', slug: 'antojitos' },
  { id: 'ensaladas', nombre: 'Ensalada', slug: 'ensaladas' },
]

export const SECCIONES_SUPER: SeccionSuper[] = [
  { id: 'verduras', nombre: 'Frutas y verduras', orden: 1 },
  { id: 'carnes', nombre: 'Carnes', orden: 2 },
  { id: 'lacteos', nombre: 'Lácteos y huevo', orden: 3 },
  { id: 'abarrotes', nombre: 'Tortillería y abarrotes', orden: 4 },
  { id: 'basicos', nombre: 'Básicos de cocina', orden: 5, nota: 'Revisa si tienes' },
]

const ing = (id: string, nombre: string, seccion_id: string, unidad_base: Unidad, alergenos: Alergeno[] = [], contenido?: Ingrediente['contenido']): Ingrediente => ({ id, nombre, seccion_id, unidad_base, alergenos, contenido })
const g = (cantidad: number) => ({ cantidad, unidad: 'g' as const })
const ml = (cantidad: number) => ({ cantidad, unidad: 'ml' as const })

export const INGREDIENTES: Ingrediente[] = [
  ing('jitomate', 'Jitomate', 'verduras', 'g'),
  ing('cebolla', 'Cebolla', 'verduras', 'pieza'),
  ing('calabacita', 'Calabacita', 'verduras', 'pieza'),
  ing('tomate-verde', 'Tomate verde', 'verduras', 'g'),
  ing('lechuga', 'Lechuga', 'verduras', 'pieza'),
  ing('cilantro', 'Cilantro', 'verduras', 'manojo'),
  ing('platano', 'Plátano', 'verduras', 'pieza'),
  ing('chile-serrano', 'Chile serrano', 'verduras', 'pieza'),
  ing('nopal', 'Nopal', 'verduras', 'pieza'),
  ing('zanahoria', 'Zanahoria', 'verduras', 'pieza'),
  ing('elote', 'Elote', 'verduras', 'pieza'),
  ing('papa', 'Papa', 'verduras', 'g'),
  ing('flor-calabaza', 'Flor de calabaza', 'verduras', 'manojo'),
  ing('chicharo', 'Chícharo', 'verduras', 'g'),
  ing('pechuga', 'Pechuga de pollo', 'carnes', 'g'),
  ing('maciza', 'Maciza de cerdo', 'carnes', 'g'),
  ing('carne-molida', 'Carne molida', 'carnes', 'g'),
  ing('chambarete', 'Chambarete de res', 'carnes', 'g'),
  ing('queso-fresco', 'Queso fresco', 'lacteos', 'g', ['lacteos']),
  ing('crema', 'Crema', 'lacteos', 'envase', ['lacteos'], ml(450)),
  ing('queso-oaxaca', 'Queso Oaxaca', 'lacteos', 'g', ['lacteos']),
  ing('huevo', 'Huevo', 'lacteos', 'pieza', ['huevo']),
  ing('leche', 'Leche', 'lacteos', 'ml', ['lacteos']),
  ing('tortillas', 'Tortillas de maíz', 'abarrotes', 'g'),
  ing('tostadas', 'Tostadas', 'abarrotes', 'pieza'),
  ing('fideo', 'Fideo', 'abarrotes', 'paquete', ['gluten'], g(200)),
  ing('maiz-pozolero', 'Maíz pozolero', 'abarrotes', 'lata', [], g(800)),
  ing('garbanzo', 'Garbanzo cocido', 'abarrotes', 'lata', [], g(400)),
  ing('chile-guajillo', 'Chile guajillo', 'abarrotes', 'g'),
  ing('chile-pasilla', 'Chile pasilla', 'abarrotes', 'g'),
  ing('chipotle', 'Chile chipotle', 'abarrotes', 'lata', [], g(200)),
  ing('bolillo', 'Bolillo', 'abarrotes', 'pieza', ['gluten']),
  ing('frijoles', 'Frijoles refritos', 'abarrotes', 'bolsa', [], g(430)),
  ing('avena', 'Avena', 'abarrotes', 'paquete', ['gluten'], g(400)),
  ing('arroz', 'Arroz', 'abarrotes', 'g'),
  ing('mole', 'Mole en pasta', 'abarrotes', 'g', ['nueces']),
  ing('lenteja', 'Lenteja', 'abarrotes', 'g'),
  ing('tamales', 'Tamales', 'abarrotes', 'pieza'),
  ing('masa', 'Masa de maíz', 'abarrotes', 'g'),
  // Muchas tablillas llevan almendra.
  ing('chocolate', 'Chocolate de mesa', 'abarrotes', 'g', ['nueces']),
  ing('aceite', 'Aceite', 'basicos', 'ml'),
  ing('sal', 'Sal', 'basicos', 'al_gusto'),
  ing('limon', 'Limón', 'basicos', 'pieza'),
]

/* ---------- Recetas ---------- */

export const RECETAS: Receta[] = []
export const RECETA_INGREDIENTES: RecetaIngrediente[] = []
export const PASOS: PasoReceta[] = []
/** Ingredientes principales de la tarjeta (máx. 3, criterio S1-03-01). */
export const PRINCIPALES: Record<string, string> = {}

const V: EtiquetaDieta = 'vegetariana'
const VG: EtiquetaDieta = 'vegana'
const SG: EtiquetaDieta = 'sin_gluten'
const SL: EtiquetaDieta = 'sin_lacteos'

type PasoTexto = [titulo: string, min: number, descripcion: string, escala?: boolean]

/** Alta de receta: cantidades para 4 porciones. El tiempo total se deriva de los pasos. */
const receta = (
  id: string,
  nombre: string,
  categoria_id: string,
  dificultad: Receta['dificultad'],
  principales: string,
  etiquetas_dieta: EtiquetaDieta[],
  cantidades: Record<string, number>,
  pasos: PasoTexto[],
) => {
  RECETAS.push({
    id, slug: id, nombre, categoria_id, dificultad, etiquetas_dieta,
    tiempo_total_min: pasos.reduce((t, p) => t + p[1], 0), porciones_base: 4, costo_estimado: 0,
  })
  PRINCIPALES[id] = principales
  Object.entries(cantidades).forEach(([ingrediente_id, cantidad], i) =>
    RECETA_INGREDIENTES.push({
      receta_id: id, ingrediente_id, cantidad, es_principal: i < 3,
      unidad: INGREDIENTES.find(x => x.id === ingrediente_id)!.unidad_base,
    }),
  )
  pasos.forEach(([titulo, duracion_min, descripcion, escala = false], i) =>
    PASOS.push({ receta_id: id, orden: i + 1, titulo, descripcion, tipo: 'preparacion', duracion_min, escala_con_porciones: escala }),
  )
}

receta('tostadas-de-tinga', 'Tostadas de tinga', 'antojitos', 'facil', 'Pollo · Jitomate · Chipotle', [SG],
  { pechuga: 500, jitomate: 500, cebolla: 1, crema: 0.25, tostadas: 12, chipotle: 0.25 },
  [['Cuece el pollo', 12, 'Cuece la pechuga con sal y deshébrala.', true], ['Prepara la tinga', 8, 'Guisa la cebolla con jitomate y chipotle.', true], ['Mezcla', 3, 'Agrega el pollo y deja que se impregne.'], ['Arma las tostadas', 2, 'Sirve sobre la tostada con crema.']])
receta('sopa-de-tortilla', 'Sopa de tortilla', 'sopas', 'facil', 'Tortilla · Jitomate · Chile pasilla', [V, SG],
  { tortillas: 250, jitomate: 500, cebolla: 1, 'queso-fresco': 100, 'chile-pasilla': 20 },
  [['Dora las tortillas', 8, 'Corta en tiras y dora en aceite.', true], ['Licúa el caldillo', 5, 'Licúa jitomate, cebolla y chile pasilla.', true], ['Hierve', 15, 'Cocina el caldillo a fuego medio.'], ['Sirve', 2, 'Agrega tortilla y queso al servir.']])
receta('chilaquiles-verdes', 'Chilaquiles verdes', 'desayunos', 'facil', 'Tortilla · Tomate verde · Crema', [V, SG],
  { tortillas: 300, 'tomate-verde': 500, crema: 0.25 },
  [['Prepara la salsa', 10, 'Hierve el tomate verde y lícualo.', true], ['Dora las tortillas', 7, 'Corta en triángulos y dora.', true], ['Mezcla y sirve', 3, 'Baña con salsa y termina con crema.']])
receta('tacos-de-pollo', 'Tacos de pollo', 'antojitos', 'facil', 'Pollo · Tortilla · Cebolla', [SG, SL],
  { pechuga: 500, tortillas: 400, cebolla: 1 },
  [['Asa el pollo', 12, 'Corta en tiras y asa con sal y limón.', true], ['Pica la cebolla', 3, 'Pícala fina para servir.'], ['Arma los tacos', 5, 'Calienta las tortillas y rellena.']])
receta('arroz-con-pollo', 'Arroz con pollo', 'guisados', 'media', 'Pollo · Arroz · Chícharo', [SG, SL],
  { pechuga: 500, arroz: 400, chicharo: 150, jitomate: 250 },
  [['Dora el pollo', 10, 'Corta en cubos y dora.', true], ['Sofríe el arroz', 8, 'Fríe el arroz hasta que suene seco.', true], ['Cuece todo junto', 25, 'Agrega jitomate licuado, chícharo y agua.'], ['Deja reposar', 2, 'Apaga, tapa y espera.']])
receta('enfrijoladas', 'Enfrijoladas', 'antojitos', 'facil', 'Frijol · Tortilla · Queso fresco', [V, SG],
  { frijoles: 0.5, tortillas: 350, 'queso-fresco': 100 },
  [['Calienta los frijoles', 10, 'Licúalos con un poco de agua y calienta.', true], ['Pasa las tortillas', 8, 'Caliéntalas y báñalas en frijol.'], ['Sirve', 7, 'Dobla y termina con queso fresco.']])
receta('calabacitas-con-queso', 'Calabacitas con queso', 'guisados', 'facil', 'Calabacita · Elote · Queso', [V, SG],
  { calabacita: 4, elote: 2, 'queso-fresco': 150, jitomate: 250 },
  [['Pica la verdura', 8, 'Corta calabacita y jitomate en cubos.', true], ['Guisa', 18, 'Cocina con elote a fuego medio.'], ['Agrega el queso', 4, 'Incorpora el queso y sirve.']])
receta('caldo-tlalpeno', 'Caldo tlalpeño', 'caldos', 'media', 'Pollo · Garbanzo · Chipotle', [SG, SL],
  { pechuga: 450, calabacita: 1, jitomate: 300, cebolla: 0.5, garbanzo: 1, chipotle: 0.25 },
  [['Cuece el pollo', 25, 'Cuece la pechuga con cebolla y sal.', true], ['Prepara el caldillo', 8, 'Licúa jitomate con chipotle.', true], ['Suma la verdura', 12, 'Agrega calabacita y garbanzo.'], ['Deshebra', 3, 'Regresa el pollo deshebrado.'], ['Sazona', 1, 'Prueba y ajusta la sal.'], ['Sirve', 1, 'Sirve con limón.']])
receta('enmoladas', 'Enmoladas', 'antojitos', 'media', 'Mole · Pollo · Tortilla', [SG],
  { mole: 250, pechuga: 450, tortillas: 400, 'queso-fresco': 100 },
  [['Cuece el pollo', 20, 'Cuece y deshebra la pechuga.', true], ['Disuelve el mole', 10, 'Calienta con caldo hasta espesar.', true], ['Arma', 10, 'Rellena las tortillas y baña con mole.']])
receta('entomatadas', 'Entomatadas', 'antojitos', 'facil', 'Jitomate · Tortilla · Queso fresco', [V, SG],
  { jitomate: 800, tortillas: 400, 'queso-fresco': 150 },
  [['Haz el caldillo', 12, 'Cuece y licúa el jitomate.', true], ['Pasa las tortillas', 8, 'Caliéntalas y báñalas.'], ['Sirve', 5, 'Rellena de queso y dobla.']])
receta('chilaquiles-rojos', 'Chilaquiles rojos', 'desayunos', 'facil', 'Tortilla · Jitomate · Crema', [V, SG],
  { tortillas: 300, jitomate: 500, crema: 0.25 },
  [['Prepara la salsa', 10, 'Asa y licúa el jitomate.', true], ['Dora las tortillas', 7, 'Corta en triángulos y dora.', true], ['Mezcla y sirve', 3, 'Baña con salsa y termina con crema.']])
receta('tinga-de-pollo', 'Tinga de pollo', 'guisados', 'facil', 'Pollo · Jitomate · Cebolla', [SG, SL],
  { pechuga: 500, jitomate: 500, cebolla: 1, chipotle: 0.25 },
  [['Cuece el pollo', 15, 'Cuece la pechuga y deshébrala.', true], ['Guisa', 10, 'Sofríe cebolla, jitomate y chipotle.', true], ['Mezcla', 5, 'Agrega el pollo y sazona.']])
receta('enchiladas-verdes', 'Enchiladas verdes', 'antojitos', 'media', 'Pollo · Tomate verde · Tortilla', [SG],
  { pechuga: 450, 'tomate-verde': 800, tortillas: 450, 'queso-fresco': 200, crema: 0.5, cilantro: 0.5, cebolla: 0.5, 'chile-serrano': 3 },
  [['Cuece el pollo', 25, 'Cuece la pechuga con cebolla y sal; deshébrala.', true], ['Prepara la salsa', 10, 'Hierve el tomate verde con chile serrano y lícualo con cilantro.', true], ['Pasa las tortillas', 5, 'Calienta las tortillas en aceite para que no se rompan.'], ['Rellena y baña', 3, 'Rellena con pollo, enrolla y cubre con la salsa caliente.'], ['Sirve', 2, 'Termina con crema y queso fresco.']])
receta('quesadillas', 'Quesadillas', 'antojitos', 'facil', 'Queso Oaxaca · Tortilla', [V, SG],
  { 'queso-oaxaca': 300, tortillas: 400 },
  [['Rellena', 5, 'Deshebra el queso y reparte en las tortillas.', true], ['Calienta', 10, 'Dora en comal hasta que el queso se funda.']])
receta('huevos-a-la-mexicana', 'Huevos a la mexicana', 'desayunos', 'facil', 'Huevo · Jitomate · Chile serrano', [V, SG, SL],
  { huevo: 8, jitomate: 400, cebolla: 1, 'chile-serrano': 3 },
  [['Pica la verdura', 5, 'Pica jitomate, cebolla y chile.', true], ['Sofríe', 5, 'Cocina la verdura hasta suavizar.'], ['Agrega el huevo', 5, 'Revuelve hasta que cuaje.']])
receta('huevos-rancheros', 'Huevos rancheros', 'desayunos', 'facil', 'Huevo · Jitomate · Frijol', [V, SG, SL],
  { huevo: 6, jitomate: 500, 'chile-serrano': 3, frijoles: 0.25 },
  [['Haz la salsa', 10, 'Asa y licúa jitomate con chile.', true], ['Fríe los huevos', 5, 'Fríelos al gusto.'], ['Sirve', 2, 'Baña con salsa y acompaña con frijoles.']])
receta('avena-con-platano', 'Avena con plátano', 'desayunos', 'facil', 'Avena · Plátano · Leche', [V],
  { avena: 0.5, platano: 3, leche: 1000 },
  [['Cuece la avena', 8, 'Cocina la avena con leche.', true], ['Sirve', 2, 'Agrega el plátano en rodajas.']])
receta('hot-cakes-de-avena', 'Hot cakes de avena', 'desayunos', 'facil', 'Avena · Plátano · Huevo', [V],
  { avena: 0.5, platano: 3, leche: 1000, huevo: 4 },
  [['Licúa la mezcla', 5, 'Licúa avena, plátano, leche y huevo.', true], ['Cocina', 15, 'Vierte en un sartén y voltea al burbujear.', true]])
receta('molletes', 'Molletes', 'desayunos', 'facil', 'Bolillo · Frijol · Queso', [V],
  { bolillo: 6, frijoles: 0.25, 'queso-fresco': 100 },
  [['Prepara el pan', 5, 'Abre los bolillos y unta frijol.', true], ['Gratina', 10, 'Agrega queso y hornea.']])
receta('ensalada-de-pollo', 'Ensalada de pollo', 'ensaladas', 'facil', 'Pollo · Lechuga · Jitomate', [SG, SL],
  { pechuga: 400, lechuga: 0.5, jitomate: 300 },
  [['Asa el pollo', 15, 'Asa la pechuga y rebánala.', true], ['Mezcla', 5, 'Sirve con lechuga y jitomate.']])
receta('pozole', 'Pozole rojo', 'sopas', 'media', 'Cerdo · Maíz pozolero · Guajillo', [SG, SL],
  { maciza: 1000, 'maiz-pozolero': 1, 'chile-guajillo': 50, jitomate: 300, cebolla: 2, lechuga: 0.5 },
  [['Cuece la carne', 40, 'Cuece la maciza hasta que esté suave.', true], ['Prepara el chile', 10, 'Hidrata y licúa el guajillo con jitomate.', true], ['Junta todo', 8, 'Agrega maíz y chile al caldo.'], ['Sirve', 2, 'Acompaña con lechuga.']])
receta('calabacitas', 'Calabacitas a la mexicana', 'guisados', 'facil', 'Calabacita · Jitomate · Chile', [V, VG, SG, SL],
  { calabacita: 3, jitomate: 300, 'chile-serrano': 2 },
  [['Pica la verdura', 8, 'Corta todo en cubos.', true], ['Guisa', 17, 'Cocina tapado a fuego medio.']])
receta('caldo-de-pollo', 'Caldo de pollo', 'caldos', 'facil', 'Pollo · Calabacita · Cilantro', [SG, SL],
  { pechuga: 450, calabacita: 1, cebolla: 1, cilantro: 0.5 },
  [['Cuece el pollo', 25, 'Cuece la pechuga con cebolla.', true], ['Agrega la verdura', 12, 'Suma calabacita y cilantro.'], ['Sirve', 3, 'Acompaña con limón.']])
receta('sopa-de-fideo', 'Sopa de fideo', 'sopas', 'facil', 'Fideo · Jitomate', [V, VG, SL],
  { fideo: 2, jitomate: 300 },
  [['Dora el fideo', 5, 'Dóralo en aceite sin quemarlo.', true], ['Hierve', 15, 'Agrega caldillo de jitomate y cuece.']])
receta('quesadillas-de-flor', 'Quesadillas de flor de calabaza', 'antojitos', 'facil', 'Flor de calabaza · Queso · Tortilla', [V, SG],
  { 'flor-calabaza': 1, 'queso-oaxaca': 250, tortillas: 400, cebolla: 0.5 },
  [['Saltea la flor', 8, 'Cocina la flor con cebolla.', true], ['Arma y dora', 12, 'Rellena las tortillas y dora en comal.']])
receta('pollo-con-verduras', 'Pollo con verduras', 'guisados', 'facil', 'Pollo · Calabacita · Zanahoria', [SG, SL],
  { pechuga: 500, calabacita: 2, zanahoria: 3 },
  [['Dora el pollo', 10, 'Corta en cubos y dora.', true], ['Agrega la verdura', 15, 'Cocina tapado hasta suavizar.']])
receta('arroz-con-frijoles', 'Arroz con frijoles', 'guisados', 'facil', 'Arroz · Frijol', [V, VG, SG, SL],
  { arroz: 400, frijoles: 1 },
  [['Cuece el arroz', 30, 'Sofríe y cuece con agua.', true], ['Sirve', 5, 'Acompaña con frijoles calientes.']])
receta('picadillo', 'Picadillo', 'guisados', 'facil', 'Carne molida · Papa · Zanahoria', [SG, SL],
  { 'carne-molida': 600, papa: 400, zanahoria: 2, jitomate: 300 },
  [['Dora la carne', 12, 'Cocina la carne hasta dorar.', true], ['Suma la verdura', 23, 'Agrega papa, zanahoria y jitomate.', true]])
receta('lentejas', 'Sopa de lentejas', 'sopas', 'facil', 'Lenteja · Jitomate · Zanahoria', [V, VG, SG, SL],
  { lenteja: 400, jitomate: 300, zanahoria: 2 },
  [['Cuece la lenteja', 25, 'Cuece con agua y sal.', true], ['Agrega el guiso', 15, 'Suma jitomate y zanahoria.']])
receta('ensalada-de-nopales', 'Ensalada de nopales', 'ensaladas', 'facil', 'Nopal · Jitomate · Cebolla', [V, VG, SG, SL],
  { nopal: 6, jitomate: 250, cebolla: 1, cilantro: 0.5 },
  [['Cuece el nopal', 10, 'Cuece en cubos y escurre.', true], ['Mezcla', 5, 'Agrega jitomate, cebolla y cilantro.']])
receta('caldo-de-res', 'Caldo de res', 'caldos', 'media', 'Res · Elote · Calabacita', [SG, SL],
  { chambarete: 1000, elote: 2, calabacita: 2, zanahoria: 2 },
  [['Cuece la carne', 35, 'Cuece en olla de presión.', true], ['Agrega la verdura', 15, 'Suma elote, calabacita y zanahoria.']])
receta('champurrado', 'Tamales con champurrado', 'antojitos', 'media', 'Tamal · Chocolate · Leche', [V, SG],
  { tamales: 8, leche: 1000, chocolate: 180, masa: 150 },
  [['Calienta los tamales', 20, 'Caliéntalos al vapor.', true], ['Prepara el champurrado', 25, 'Disuelve la masa y el chocolate en leche.', true]])
receta('crema-de-elote', 'Crema de elote', 'sopas', 'facil', 'Elote · Leche · Crema', [V, SG],
  { elote: 4, leche: 500, crema: 0.25 },
  [['Cuece el elote', 15, 'Desgrana y cuece.', true], ['Licúa y calienta', 15, 'Licúa con leche y calienta sin hervir.']])

/** Lo básico que usa cada receta (4 porciones). Va aparte: se revisa en casa y no suma a la compra. */
const basicos = (ids: string[], cantidades: Record<string, number>) => ids.map(id => [id, cantidades] as const)
export const RECETA_BASICOS: Record<string, Record<string, number>> = Object.fromEntries([
  ...basicos(['sopa-de-tortilla', 'chilaquiles-verdes', 'chilaquiles-rojos', 'enchiladas-verdes'], { aceite: 60, sal: 1 }),
  ...basicos(['tostadas-de-tinga', 'tinga-de-pollo', 'arroz-con-pollo', 'arroz-con-frijoles', 'sopa-de-fideo', 'huevos-a-la-mexicana', 'huevos-rancheros', 'calabacitas-con-queso', 'calabacitas', 'pollo-con-verduras', 'picadillo'], { aceite: 30, sal: 1 }),
  ...basicos(['enmoladas', 'entomatadas', 'pozole', 'lentejas', 'ensalada-de-nopales', 'caldo-de-res', 'crema-de-elote'], { sal: 1 }),
  ...basicos(['quesadillas-de-flor', 'hot-cakes-de-avena'], { aceite: 15 }),
  ...basicos(['tacos-de-pollo', 'ensalada-de-pollo'], { aceite: 15, sal: 1, limon: 2 }),
  ...basicos(['caldo-tlalpeno', 'caldo-de-pollo'], { sal: 1, limon: 2 }),
])

/** Orden de las sugerencias en «Planear semana». */
export const SUGERENCIAS = ['tostadas-de-tinga', 'sopa-de-tortilla', 'chilaquiles-verdes', 'tacos-de-pollo', 'arroz-con-pollo', 'enfrijoladas', 'calabacitas-con-queso', 'caldo-tlalpeno']
export const PARECIDAS_A_ENCHILADAS = ['enmoladas', 'entomatadas', 'chilaquiles-rojos', 'enfrijoladas']

/* ---------- Menús prearmados ---------- */

export const MENUS_PREARMADOS: MenuPrearmado[] = [
  { id: 'semana-rapida', nombre: 'Semana rápida', tipo: 'rapida', num_platillos: 7, tiempo_promedio_min: 25, ingredientes_compartidos: true },
  { id: 'semana-economica', nombre: 'Semana económica', tipo: 'economica', num_platillos: 7, tiempo_promedio_min: 35, ingredientes_compartidos: true },
  { id: 'vegetariana', nombre: 'Vegetariana', tipo: 'vegetariana', num_platillos: 5, tiempo_promedio_min: 30, ingredientes_compartidos: false },
  { id: 'temporada-invierno', nombre: 'Temporada de invierno', tipo: 'temporada', num_platillos: 6, tiempo_promedio_min: 40, ingredientes_compartidos: false },
]
export const TIPO_MENU: Record<MenuPrearmado['tipo'], string> = { rapida: 'Rápida', economica: 'Económica', vegetariana: 'Vegetariana', temporada: 'Temporada' }

const menu = (menu_id: string, slugs: string[]): MenuReceta[] => slugs.map((receta_id, i) => ({ menu_id, receta_id, dia: i + 1 }))

/** Tabla intermedia MenuReceta (ENT.01 · Notas): receta por día del menú. */
export const MENU_RECETAS: MenuReceta[] = [
  ...menu('semana-rapida', ['tinga-de-pollo', 'molletes', 'tacos-de-pollo', 'enfrijoladas', 'sopa-de-tortilla', 'quesadillas-de-flor', 'pollo-con-verduras']),
  ...menu('semana-economica', ['arroz-con-frijoles', 'picadillo', 'enfrijoladas', 'lentejas', 'huevos-a-la-mexicana', 'calabacitas', 'chilaquiles-verdes']),
  ...menu('vegetariana', ['calabacitas', 'enfrijoladas', 'ensalada-de-nopales', 'lentejas', 'quesadillas-de-flor']),
  ...menu('temporada-invierno', ['pozole', 'caldo-de-res', 'champurrado', 'crema-de-elote', 'lentejas', 'sopa-de-tortilla']),
]

/** Platillo que ilustra cada menú; siempre es uno de los que incluye. */
export const FOTO_MENU: Record<string, string> = {
  'semana-rapida': 'tacos-de-pollo',
  'semana-economica': 'picadillo',
  vegetariana: 'ensalada-de-nopales',
  'temporada-invierno': 'pozole',
  'plan-4-dias': 'caldo-de-pollo',
  repetir: 'caldo-tlalpeno',
}

/** Texto editorial del panel (no forma parte de ENT.01): por qué conviene el menú. */
export const NOTAS_MENU: Record<string, string> = {
  'semana-rapida': 'Comparten pollo, frijol y tortilla: compras menos.',
  'semana-economica': 'Rinden con frijol, arroz y huevo: gastas menos.',
  vegetariana: 'Sin carne, con calabacita, nopal y lenteja de temporada.',
  'temporada-invierno': 'Caldos y sopas calientes para los días fríos.',
}

/** Con alergias o dieta, los platillos cambian y la nota ya no puede nombrar ingredientes. */
export const NOTAS_CON_PREFERENCIAS: Record<string, string> = {
  'semana-rapida': 'Comparten ingredientes: compras menos.',
  'semana-economica': 'Usan ingredientes que rinden: gastas menos.',
}

export const recetaPorId = (id: string) => RECETAS.find(r => r.id === id)

/** Recetas de un menú, ordenadas por día. */
export const recetasDelMenu = (menuId: string) =>
  MENU_RECETAS.filter(mr => mr.menu_id === menuId)
    .sort((a, b) => a.dia - b.dia)
    .map(mr => ({ dia: mr.dia, receta: recetaPorId(mr.receta_id)! }))

/** Platillos que se nombran en la tarjeta de cada menú, si quedaron en el plan. */
export const PLATILLOS_MENU: Record<string, string[]> = {
  'semana-rapida': ['tinga-de-pollo', 'molletes', 'tacos-de-pollo'],
  'semana-economica': ['arroz-con-frijoles', 'picadillo', 'enfrijoladas'],
  vegetariana: ['ensalada-de-nopales', 'enfrijoladas', 'lentejas'],
  'temporada-invierno': ['pozole', 'caldo-de-res', 'crema-de-elote'],
  'plan-4-dias': ['tinga-de-pollo', 'caldo-de-pollo', 'enchiladas-verdes'],
  repetir: ['huevos-rancheros', 'enchiladas-verdes', 'molletes'],
}

/** Plan con huecos: 4 comidas que comparten pollo, jitomate y tortilla. */
export const PLAN_4_DIAS = ['tinga-de-pollo', 'tostadas-de-tinga', 'caldo-de-pollo', 'enchiladas-verdes']

/** Semana de 15 comidas (falta el sábado): base para repetir y completar la semana. */
export const SEMANA_BASE: Record<string, string> = {
  '1-desayuno': 'huevos-rancheros', '1-comida': 'tinga-de-pollo', '1-cena': 'sopa-de-fideo',
  '2-desayuno': 'avena-con-platano', '2-comida': 'ensalada-de-pollo',
  '3-desayuno': 'chilaquiles-verdes', '3-comida': 'enchiladas-verdes', '3-cena': 'quesadillas',
  '4-desayuno': 'huevos-a-la-mexicana', '4-comida': 'pozole',
  '5-desayuno': 'molletes', '5-comida': 'calabacitas', '5-cena': 'caldo-de-pollo',
  '7-desayuno': 'hot-cakes-de-avena', '7-comida': 'enfrijoladas',
}

/** Cambios sugeridos al repetir la semana pasada (S1-01-03). */
export const CAMBIOS_SUGERIDOS = [
  { clave: '4-comida', receta: 'caldo-tlalpeno', en_vez_de: 'Pozole' },
  { clave: '1-comida', receta: 'tacos-de-pollo', en_vez_de: 'Tinga' },
]
