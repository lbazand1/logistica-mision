// Catálogo inicial armado con las compras de la misión de invierno (julio 2026).
// Se puede editar desde la app (pestaña "Datos" > "Catálogo"), así que no hace falta tocar este archivo.
// precioRef = último precio unitario pagado en invierno (sirve de referencia, no es obligatorio).
// litros = solo para el agua, para sumar cuántos litros consume cada paraje.
// gramos = contenido de una unidad de venta (sirve para pasar los menús a unidades: 1 paquete de fideos = 500 g).
// pesoPieza = kilos promedio de una pieza (una cebolla, un tomate): si alguien pide "4 papas", la app lo pasa a kilos.
// Origen de los pesos por pieza (revisados el 24/12/2026): cebolla 0,28, morrón 0,185, zanahoria 0,23 y lechuga 0,345 son
// promedios de las compras de julio 2026 con piezas anotadas (hoja Compras); zapallito 0,18 sale de la tabla de pesos y
// medidas de alimentos de la UBA. Tomate, papa y berenjena se revisaron y quedan igual. Limón 0,12 es un supuesto.
//   Salen de las compras de julio 2026 (piezas contra kilos). Papa y zapallito son supuestos: corrígelos al pesar.

var CATALOGO_INICIAL = [
  // Agua
  { nombre: "Agua bidón 6 L", unidad: "u.", categoria: "Agua", precioRef: 0, litros: 6 },
  { nombre: "Agua bidón 20 L", unidad: "u.", categoria: "Agua", precioRef: 0, litros: 20 },

  // Almacén
  { nombre: "Fideos 500g", unidad: "u.", categoria: "Almacén", precioRef: 1690, gramos: 500 },
  { nombre: "Arroz 1kg", unidad: "u.", categoria: "Almacén", precioRef: 975, gramos: 1000 },
  { nombre: "Polenta", unidad: "u.", categoria: "Almacén", precioRef: 1490 },
  { nombre: "Puré de tomate 520g - Sin TAC", alias: ["Puré de tomate 520g sin TAC"], unidad: "u.", categoria: "Almacén", precioRef: 999, gramos: 520 },
  { nombre: "Puré de tomate - Mora 520g (con TAC)", alias: ["Puré de tomate 520g con TAC"], unidad: "u.", categoria: "Almacén", precioRef: 729, gramos: 520 },
  { nombre: "Arvejas en lata 340g", unidad: "u.", categoria: "Almacén", precioRef: 729, gramos: 340 },
  { nombre: "Choclo en lata 340g", unidad: "u.", categoria: "Almacén", precioRef: 1750 },
  { nombre: "Jardinera caja 340g", unidad: "u.", categoria: "Almacén", precioRef: 1150, gramos: 340 },
  { nombre: "Lentejas en lata 300g", unidad: "u.", categoria: "Almacén", precioRef: 621, gramos: 300 },
  { nombre: "Lentejas 500g", unidad: "u.", categoria: "Almacén", precioRef: 0, gramos: 500 },
  { nombre: "Mayonesa 475g", unidad: "u.", categoria: "Almacén", precioRef: 1005.55, gramos: 475 },
  // Atún: el paraje pide "Atún" y quien compra elige el tipo.
  { nombre: "Atún", unidad: "u.", categoria: "Almacén", gramos: 170, etiquetaVariante: "Tipo" },
  // Productos que la app de la misión ya pide y no estaban (27/12/2026). Sin precio de referencia: se carga al comprar.
  { nombre: "Sal 500g", unidad: "u.", categoria: "Almacén", gramos: 500 },
  { nombre: "Azúcar 1kg", unidad: "u.", categoria: "Almacén", gramos: 1000 },
  { nombre: "Yerba 1kg", unidad: "u.", categoria: "Almacén", gramos: 1000 },
  { nombre: "Mate cocido (caja de saquitos)", unidad: "u.", categoria: "Almacén" },
  { nombre: "Dulce de leche 400g", unidad: "u.", categoria: "Almacén", gramos: 400 },
  { nombre: "Mermelada 400g", unidad: "u.", categoria: "Almacén", gramos: 400 },
  { nombre: "Atún desmenuzado 170g", unidad: "u.", categoria: "Almacén", precioRef: 1899, gramos: 170, grupo: "Atún", marca: "desmenuzado" },
  { nombre: "Atún en lomitos 170g", unidad: "u.", categoria: "Almacén", precioRef: 3999.9, gramos: 170, grupo: "Atún", marca: "en lomitos" },
  { nombre: "Aceite 900ml", unidad: "u.", categoria: "Almacén", precioRef: 4500 },
  { nombre: "Galletas de agua 315g", unidad: "u.", categoria: "Almacén", precioRef: 1931 },
  { nombre: "Galletitas dulces 500g", unidad: "u.", categoria: "Almacén", precioRef: 2850 },
  { nombre: "Jugo en polvo 20g", unidad: "u.", categoria: "Almacén", precioRef: 299 },
  { nombre: "Nesquik", unidad: "u.", categoria: "Almacén", precioRef: 3500 },
  { nombre: "Té de manzanilla", unidad: "u.", categoria: "Almacén", precioRef: 1699.9 },
  { nombre: "Provenzal", unidad: "u.", categoria: "Almacén", precioRef: 0 },

  // Carnes
  // Carne picada: el paraje pide "Carne picada" y quien compra elige el tipo.
  { nombre: "Carne picada", unidad: "kg", categoria: "Carnes", etiquetaVariante: "Tipo" },
  { nombre: "Carne picada común", unidad: "kg", categoria: "Carnes", precioRef: 11500, grupo: "Carne picada", marca: "común" },
  { nombre: "Carne picada especial", unidad: "kg", categoria: "Carnes", precioRef: 19900, grupo: "Carne picada", marca: "especial" },
  { nombre: "Carne especial en fetas", unidad: "kg", categoria: "Carnes", precioRef: 18400 },
  { nombre: "Pollo, pata y muslo", alias: ["Pollo pata y muslo"], unidad: "kg", categoria: "Carnes", precioRef: 4599 },
  { nombre: "Pollo, pechuga", alias: ["Pollo pechuga"], unidad: "kg", categoria: "Carnes", precioRef: 8700 },
  { nombre: "Milanesas", unidad: "kg", categoria: "Carnes", precioRef: 0 },

  // Lácteos y huevos
  { nombre: "Leche 1 L", unidad: "u.", categoria: "Lácteos y huevos", precioRef: 1900 },
  { nombre: "Manteca 200g", unidad: "u.", categoria: "Lácteos y huevos", precioRef: 3390 },
  { nombre: "Queso cremoso", unidad: "kg", categoria: "Lácteos y huevos", precioRef: 13502.82 },
  { nombre: "Crema chantilly", unidad: "u.", categoria: "Lácteos y huevos", precioRef: 11200 },
  { nombre: "Maple de huevos", unidad: "u.", categoria: "Lácteos y huevos", precioRef: 6400, gramos: 1500 },

  // Panadería
  { nombre: "Pan", unidad: "kg", categoria: "Panadería", precioRef: 2100 },

  // Verdura
  { nombre: "Cebolla", unidad: "kg", categoria: "Verdura", precioRef: 1350, pesoPieza: 0.28 },
  { nombre: "Tomate", unidad: "kg", categoria: "Verdura", precioRef: 3300, pesoPieza: 0.15 },
  { nombre: "Lechuga", unidad: "kg", categoria: "Verdura", precioRef: 2650, pesoPieza: 0.345 },
  { nombre: "Papa blanca", unidad: "kg", categoria: "Verdura", precioRef: 1790, pesoPieza: 0.2 },
  { nombre: "Zanahoria", unidad: "kg", categoria: "Verdura", precioRef: 1900, pesoPieza: 0.23 },
  { nombre: "Morrón", unidad: "kg", categoria: "Verdura", precioRef: 3200, pesoPieza: 0.185 },
  { nombre: "Berenjena", unidad: "kg", categoria: "Verdura", precioRef: 2900, pesoPieza: 0.3 },
  { nombre: "Zapallito", unidad: "kg", categoria: "Verdura", precioRef: 2800, pesoPieza: 0.18 },
  // Fruta: se cuenta por unidad; "gramos" es el peso promedio de una fruta, para el menú (1 por persona = 150 g)
  { nombre: "Fruta", unidad: "u.", categoria: "Verdura", precioRef: 0, gramos: 150 },
  // Limón: sin precio de referencia (no figura en las planillas); peso por pieza supuesto, corregible en Datos.
  { nombre: "Limón", unidad: "kg", categoria: "Verdura", pesoPieza: 0.12 },
  { nombre: "Cabeza de ajo", unidad: "u.", categoria: "Verdura", precioRef: 900 },

  // Limpieza e higiene
  { nombre: "Jabón de mano barra", alias: ["Jabón de manos en barra"], unidad: "u.", categoria: "Limpieza e higiene", precioRef: 750 },
  { nombre: "Jabón de manos líquido", unidad: "u.", categoria: "Limpieza e higiene", precioRef: 2300 },
  { nombre: "Desodorante de piso", unidad: "u.", categoria: "Limpieza e higiene", precioRef: 869 },
  { nombre: "Rollo de cocina 3u.", alias: ["Rollo de cocina x3"], unidad: "u.", categoria: "Limpieza e higiene", precioRef: 1750 },
  { nombre: "Papel higiénico (4u.)", alias: ["Papel higiénico x4"], unidad: "u.", categoria: "Limpieza e higiene", precioRef: 2590 },
  { nombre: "Bolsas de residuo 45x60", alias: ["Bolsas 45x60"], unidad: "u.", categoria: "Limpieza e higiene", precioRef: 1200 },
  { nombre: "Encendedor", unidad: "u.", categoria: "Limpieza e higiene", precioRef: 500 },
  { nombre: "Fósforos", unidad: "u.", categoria: "Limpieza e higiene" },
  { nombre: "Detergente", unidad: "u.", categoria: "Limpieza e higiene" },
  { nombre: "Esponja", unidad: "u.", categoria: "Limpieza e higiene" },
  { nombre: "Garrafa", unidad: "u.", categoria: "Limpieza e higiene" },

  // Mosquitos
  { nombre: "Repelente de mosquitos", unidad: "u.", categoria: "Mosquitos", etiquetaVariante: "Marca" },
  // Marcas: no se ven en Pedir; quien compra elige una en Comprar y el consumo se cuenta junto.
  { nombre: "Repelente FOL", unidad: "u.", categoria: "Mosquitos", precioRef: 4999.9, grupo: "Repelente de mosquitos", marca: "FOL" },
  { nombre: "Repelente OFF", unidad: "u.", categoria: "Mosquitos", precioRef: 11000, grupo: "Repelente de mosquitos", marca: "OFF" },
  { nombre: "Repelente VAIS", unidad: "u.", categoria: "Mosquitos", precioRef: 5900, grupo: "Repelente de mosquitos", marca: "VAIS" },
  { nombre: "Espiral 150g", unidad: "u.", categoria: "Mosquitos", precioRef: 2690 },
  { nombre: "Mata mosquitos", unidad: "u.", categoria: "Mosquitos", precioRef: 5100 },

  // Logística (gastos del equipo, no de un paraje)
  { nombre: "Combustible (nafta)", alias: ["Combustible Infinia"], unidad: "L", categoria: "Logística", precioRef: 2294 },
];

var TIENDAS_INICIALES = [
  { nombre: "PROVEEDURIA RURAL SA", origen: "Añatuya" },
  { nombre: "YPF", origen: "Añatuya" },
  { nombre: "GRIDO", origen: "Añatuya" },
  { nombre: "Super Luli", origen: "Colonia Dora" },
  { nombre: "Panadería Rodríguez", origen: "Colonia Dora" },
  { nombre: "Verdulería", origen: "Colonia Dora" },
  { nombre: "Almacén", origen: "Vinal Esquina" },
];

// La letra es la misma que se usaba en la columna "Destino" de la planilla.
var DESTINOS_INICIALES = [
  { codigo: "B", nombre: "Bracho", paraje: true },
  { codigo: "V", nombre: "Vinal Esquina", paraje: true },
  { codigo: "L", nombre: "Logística", paraje: false },
];

// Menú de la misión de verano 2027 (menú definitivo de Gonzalo, «Menu mision Anatuya 2027.html», 18/12/2026).
// gramos = gramos por persona de cada ingrediente. Se editan en la app (Datos > Menús).
// Equivalencias usadas: 1 huevo = 50 g del maple (1500 g); ¼ lata de jardinera o arvejas = 85 g; ½ lata de atún = 85 g;
// 2 milanesas = 200 g; 1 fruta = 150 g. El pollo del arroz va con hueso (300 g); el del sándwich, pechuga (200 g).
// Son cantidades de borrador para revisar con quien cocina.
// Nombres viejos de la app -> nombres del Catálogo de la planilla (para pasar los datos guardados)
var RENOMBRES = {
  "Puré de tomate 520g sin TAC": "Puré de tomate 520g - Sin TAC",
  "Puré de tomate 520g con TAC": "Puré de tomate - Mora 520g (con TAC)",
  "Pollo pata y muslo": "Pollo, pata y muslo",
  "Pollo pechuga": "Pollo, pechuga",
  "Jabón de manos en barra": "Jabón de mano barra",
  "Rollo de cocina x3": "Rollo de cocina 3u.",
  "Papel higiénico x4": "Papel higiénico (4u.)",
  "Bolsas 45x60": "Bolsas de residuo 45x60",
  "Combustible Infinia": "Combustible (nafta)"
};

var MENUS_INICIALES = [
  { nombre: "Arroz con milanesa", ingredientes: [
    { item: "Arroz 1kg", gramos: 100 }, { item: "Milanesas", gramos: 200 } ] },
  { nombre: "Salpicón de atún", ingredientes: [
    { item: "Atún", gramos: 85 }, { item: "Papa blanca", gramos: 200 },
    { item: "Zanahoria", gramos: 80 }, { item: "Maple de huevos", gramos: 50 },
    { item: "Arvejas en lata 340g", gramos: 85 }, { item: "Mayonesa 475g", gramos: 30 } ] },
  { nombre: "Arroz con jardinera y lentejas", ingredientes: [
    { item: "Arroz 1kg", gramos: 80 }, { item: "Lentejas 500g", gramos: 50 },
    { item: "Jardinera caja 340g", gramos: 85 }, { item: "Cebolla", gramos: 50 } ] },
  { nombre: "Arroz con pollo y verduras", ingredientes: [
    { item: "Arroz 1kg", gramos: 100 }, { item: "Pollo, pata y muslo", gramos: 300 },
    { item: "Cebolla", gramos: 60 }, { item: "Morrón", gramos: 40 }, { item: "Zanahoria", gramos: 60 } ] },
  { nombre: "Revuelto gramajo (papa, zapallito, huevo y cebolla)", ingredientes: [
    { item: "Papa blanca", gramos: 250 }, { item: "Zapallito", gramos: 150 },
    { item: "Maple de huevos", gramos: 100 }, { item: "Cebolla", gramos: 80 } ] },
  { nombre: "Fideos con verduras", ingredientes: [
    { item: "Fideos 500g", gramos: 120 }, { item: "Zapallito", gramos: 100 },
    { item: "Zanahoria", gramos: 60 }, { item: "Cebolla", gramos: 60 }, { item: "Morrón", gramos: 30 } ] },
  { nombre: "Sándwich de pollo y verduras", ingredientes: [
    { item: "Pan", gramos: 150 }, { item: "Pollo, pechuga", gramos: 200 },
    { item: "Tomate", gramos: 80 }, { item: "Lechuga", gramos: 30 }, { item: "Mayonesa 475g", gramos: 20 } ] },
  { nombre: "Arroz con jardinera y atún", ingredientes: [
    { item: "Arroz 1kg", gramos: 100 }, { item: "Jardinera caja 340g", gramos: 85 },
    { item: "Atún", gramos: 58 }, { item: "Cebolla", gramos: 50 } ] },
  { nombre: "Fruta de postre (1 por persona)", ingredientes: [
    { item: "Fruta", gramos: 150 } ] },
];
