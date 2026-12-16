// Catálogo inicial armado con las compras de la misión de invierno (julio 2026).
// Se puede editar desde la app (pestaña "Datos" > "Catálogo"), así que no hace falta tocar este archivo.
// precioRef = último precio unitario pagado en invierno (sirve de referencia, no es obligatorio).
// litros = solo para el agua, para sumar cuántos litros consume cada paraje.
// gramos = contenido de una unidad de venta (sirve para pasar los menús a unidades: 1 paquete de fideos = 500 g).
// pesoPieza = kilos promedio de una pieza (una cebolla, un tomate): si alguien pide "4 papas", la app lo pasa a kilos.
//   Salen de las compras de julio 2026 (piezas contra kilos). Papa y zapallito son supuestos: corrígelos al pesar.

var CATALOGO_INICIAL = [
  // Agua
  { nombre: "Agua bidón 6 L", unidad: "u.", categoria: "Agua", precioRef: 0, litros: 6 },
  { nombre: "Agua bidón 20 L", unidad: "u.", categoria: "Agua", precioRef: 0, litros: 20 },

  // Almacén
  { nombre: "Fideos 500g", unidad: "u.", categoria: "Almacén", precioRef: 1690, gramos: 500 },
  { nombre: "Arroz 1kg", unidad: "u.", categoria: "Almacén", precioRef: 975, gramos: 1000 },
  { nombre: "Polenta", unidad: "u.", categoria: "Almacén", precioRef: 1490 },
  { nombre: "Puré de tomate 520g sin TAC", unidad: "u.", categoria: "Almacén", precioRef: 999, gramos: 520 },
  { nombre: "Puré de tomate 520g con TAC", unidad: "u.", categoria: "Almacén", precioRef: 729, gramos: 520 },
  { nombre: "Arvejas en lata 340g", unidad: "u.", categoria: "Almacén", precioRef: 729, gramos: 340 },
  { nombre: "Choclo en lata 340g", unidad: "u.", categoria: "Almacén", precioRef: 1750 },
  { nombre: "Jardinera caja 340g", unidad: "u.", categoria: "Almacén", precioRef: 1150, gramos: 340 },
  { nombre: "Lentejas en lata 300g", unidad: "u.", categoria: "Almacén", precioRef: 621, gramos: 300 },
  { nombre: "Mayonesa 475g", unidad: "u.", categoria: "Almacén", precioRef: 1005.55, gramos: 475 },
  { nombre: "Atún desmenuzado 170g", unidad: "u.", categoria: "Almacén", precioRef: 1899, gramos: 170 },
  { nombre: "Atún en lomitos 170g", unidad: "u.", categoria: "Almacén", precioRef: 3999.9, gramos: 170 },
  { nombre: "Aceite 900ml", unidad: "u.", categoria: "Almacén", precioRef: 4500 },
  { nombre: "Galletas de agua 315g", unidad: "u.", categoria: "Almacén", precioRef: 1931 },
  { nombre: "Galletitas dulces 500g", unidad: "u.", categoria: "Almacén", precioRef: 2850 },
  { nombre: "Jugo en polvo 20g", unidad: "u.", categoria: "Almacén", precioRef: 299 },
  { nombre: "Nesquik", unidad: "u.", categoria: "Almacén", precioRef: 3500 },
  { nombre: "Té de manzanilla", unidad: "u.", categoria: "Almacén", precioRef: 1699.9 },
  { nombre: "Provenzal", unidad: "u.", categoria: "Almacén", precioRef: 0 },

  // Carnes
  { nombre: "Carne picada común", unidad: "kg", categoria: "Carnes", precioRef: 11500 },
  { nombre: "Carne picada especial", unidad: "kg", categoria: "Carnes", precioRef: 19900 },
  { nombre: "Carne especial en fetas", unidad: "kg", categoria: "Carnes", precioRef: 18400 },
  { nombre: "Pollo pata y muslo", unidad: "kg", categoria: "Carnes", precioRef: 4599 },
  { nombre: "Pollo pechuga", unidad: "kg", categoria: "Carnes", precioRef: 8700 },

  // Lácteos y huevos
  { nombre: "Leche 1 L", unidad: "u.", categoria: "Lácteos y huevos", precioRef: 1900 },
  { nombre: "Manteca 200g", unidad: "u.", categoria: "Lácteos y huevos", precioRef: 3390 },
  { nombre: "Queso cremoso", unidad: "kg", categoria: "Lácteos y huevos", precioRef: 13502.82 },
  { nombre: "Crema chantilly", unidad: "u.", categoria: "Lácteos y huevos", precioRef: 11200 },
  { nombre: "Maple de huevos", unidad: "u.", categoria: "Lácteos y huevos", precioRef: 6400, gramos: 1500 },

  // Panadería
  { nombre: "Pan", unidad: "kg", categoria: "Panadería", precioRef: 2100 },

  // Verdura
  { nombre: "Cebolla", unidad: "kg", categoria: "Verdura", precioRef: 1350, pesoPieza: 0.32 },
  { nombre: "Tomate", unidad: "kg", categoria: "Verdura", precioRef: 3300, pesoPieza: 0.15 },
  { nombre: "Lechuga", unidad: "kg", categoria: "Verdura", precioRef: 2650, pesoPieza: 0.4 },
  { nombre: "Papa blanca", unidad: "kg", categoria: "Verdura", precioRef: 1790, pesoPieza: 0.2 },
  { nombre: "Zanahoria", unidad: "kg", categoria: "Verdura", precioRef: 1900, pesoPieza: 0.32 },
  { nombre: "Morrón", unidad: "kg", categoria: "Verdura", precioRef: 3200, pesoPieza: 0.32 },
  { nombre: "Berenjena", unidad: "kg", categoria: "Verdura", precioRef: 2900, pesoPieza: 0.3 },
  { nombre: "Zapallito", unidad: "kg", categoria: "Verdura", precioRef: 2800, pesoPieza: 0.25 },
  { nombre: "Cabeza de ajo", unidad: "u.", categoria: "Verdura", precioRef: 900 },

  // Limpieza e higiene
  { nombre: "Jabón de manos en barra", unidad: "u.", categoria: "Limpieza e higiene", precioRef: 750 },
  { nombre: "Jabón de manos líquido", unidad: "u.", categoria: "Limpieza e higiene", precioRef: 2300 },
  { nombre: "Desodorante de piso", unidad: "u.", categoria: "Limpieza e higiene", precioRef: 869 },
  { nombre: "Rollo de cocina x3", unidad: "u.", categoria: "Limpieza e higiene", precioRef: 1750 },
  { nombre: "Papel higiénico x4", unidad: "u.", categoria: "Limpieza e higiene", precioRef: 2590 },
  { nombre: "Bolsas 45x60", unidad: "u.", categoria: "Limpieza e higiene", precioRef: 1200 },
  { nombre: "Encendedor", unidad: "u.", categoria: "Limpieza e higiene", precioRef: 500 },

  // Mosquitos
  { nombre: "Repelente FOL", unidad: "u.", categoria: "Mosquitos", precioRef: 4999.9 },
  { nombre: "Repelente OFF", unidad: "u.", categoria: "Mosquitos", precioRef: 11000 },
  { nombre: "Repelente VAIS", unidad: "u.", categoria: "Mosquitos", precioRef: 5900 },
  { nombre: "Espiral 150g", unidad: "u.", categoria: "Mosquitos", precioRef: 2690 },
  { nombre: "Mata mosquitos", unidad: "u.", categoria: "Mosquitos", precioRef: 5100 },

  // Logística (gastos del equipo, no de un paraje)
  { nombre: "Combustible Infinia", unidad: "L", categoria: "Logística", precioRef: 2294 },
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

// Menús de la misión de verano (planilla de presupuesto, pestaña MENÚ).
// gramos = gramos por persona de cada ingrediente. Se editan en la app (Datos > Menús).
var MENUS_INICIALES = [
  { nombre: "Arroz con jardinera y lentejas", ingredientes: [
    { item: "Arroz 1kg", gramos: 150 }, { item: "Cebolla", gramos: 30 },
    { item: "Lentejas en lata 300g", gramos: 75 }, { item: "Jardinera caja 340g", gramos: 75 } ] },
  { nombre: "Puré con salsa bolognesa y ensalada de zanahoria y lechuga", ingredientes: [
    { item: "Carne picada común", gramos: 100 }, { item: "Puré de tomate 520g con TAC", gramos: 100 },
    { item: "Cebolla", gramos: 30 }, { item: "Papa blanca", gramos: 200 },
    { item: "Zanahoria", gramos: 100 }, { item: "Lechuga", gramos: 20 } ] },
  { nombre: "Ensalada rusa con atún y huevo", ingredientes: [
    { item: "Papa blanca", gramos: 150 }, { item: "Jardinera caja 340g", gramos: 50 },
    { item: "Atún desmenuzado 170g", gramos: 80 }, { item: "Maple de huevos", gramos: 50 },
    { item: "Mayonesa 475g", gramos: 20 } ] },
  { nombre: "Arroz con pollo y ensalada de zanahoria, lechuga y tomate", ingredientes: [
    { item: "Arroz 1kg", gramos: 80 }, { item: "Pollo pechuga", gramos: 100 },
    { item: "Cebolla", gramos: 30 }, { item: "Lechuga", gramos: 20 },
    { item: "Tomate", gramos: 50 }, { item: "Zanahoria", gramos: 50 } ] },
  { nombre: "Fideos con salsa y carne o pollo", ingredientes: [
    { item: "Fideos 500g", gramos: 150 }, { item: "Cebolla", gramos: 30 },
    { item: "Tomate", gramos: 50 }, { item: "Puré de tomate 520g con TAC", gramos: 50 },
    { item: "Morrón", gramos: 20 }, { item: "Carne picada común", gramos: 50 } ] },
  { nombre: "Revuelto gramajo (papa, zapallito, huevo, cebolla)", ingredientes: [
    { item: "Papa blanca", gramos: 150 }, { item: "Zapallito", gramos: 80 },
    { item: "Cebolla", gramos: 30 }, { item: "Maple de huevos", gramos: 50 },
    { item: "Arvejas en lata 340g", gramos: 50 } ] },
  { nombre: "Paella misionera (arroz con carne o pollo y verduras)", ingredientes: [
    { item: "Arroz 1kg", gramos: 80 }, { item: "Cebolla", gramos: 30 },
    { item: "Carne picada común", gramos: 100 }, { item: "Tomate", gramos: 100 },
    { item: "Morrón", gramos: 20 }, { item: "Zanahoria", gramos: 20 } ] },
];
