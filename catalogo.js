// Catálogo inicial armado con las compras de la misión de invierno (julio 2026).
// Se puede editar desde la app (pestaña "Datos" > "Catálogo"), así que no hace falta tocar este archivo.
// precioRef = último precio unitario pagado en invierno (sirve de referencia, no es obligatorio).
// litros = solo para el agua, para sumar cuántos litros consume cada paraje.

var CATALOGO_INICIAL = [
  // Agua
  { nombre: "Agua bidón 6 L", unidad: "u.", categoria: "Agua", precioRef: 0, litros: 6 },
  { nombre: "Agua bidón 20 L", unidad: "u.", categoria: "Agua", precioRef: 0, litros: 20 },

  // Almacén
  { nombre: "Fideos 500g", unidad: "u.", categoria: "Almacén", precioRef: 1690 },
  { nombre: "Arroz 1kg", unidad: "u.", categoria: "Almacén", precioRef: 975 },
  { nombre: "Polenta", unidad: "u.", categoria: "Almacén", precioRef: 1490 },
  { nombre: "Puré de tomate 520g sin TAC", unidad: "u.", categoria: "Almacén", precioRef: 999 },
  { nombre: "Puré de tomate 520g con TAC", unidad: "u.", categoria: "Almacén", precioRef: 729 },
  { nombre: "Arvejas en lata 340g", unidad: "u.", categoria: "Almacén", precioRef: 729 },
  { nombre: "Choclo en lata 340g", unidad: "u.", categoria: "Almacén", precioRef: 1750 },
  { nombre: "Jardinera caja 340g", unidad: "u.", categoria: "Almacén", precioRef: 1150 },
  { nombre: "Atún desmenuzado 170g", unidad: "u.", categoria: "Almacén", precioRef: 1899 },
  { nombre: "Atún en lomitos 170g", unidad: "u.", categoria: "Almacén", precioRef: 3999.9 },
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
  { nombre: "Maple de huevos", unidad: "u.", categoria: "Lácteos y huevos", precioRef: 6400 },

  // Panadería
  { nombre: "Pan", unidad: "kg", categoria: "Panadería", precioRef: 2100 },

  // Verdura
  { nombre: "Cebolla", unidad: "kg", categoria: "Verdura", precioRef: 1350 },
  { nombre: "Tomate", unidad: "kg", categoria: "Verdura", precioRef: 3300 },
  { nombre: "Lechuga", unidad: "kg", categoria: "Verdura", precioRef: 2650 },
  { nombre: "Papa blanca", unidad: "kg", categoria: "Verdura", precioRef: 1790 },
  { nombre: "Zanahoria", unidad: "kg", categoria: "Verdura", precioRef: 1900 },
  { nombre: "Morrón", unidad: "kg", categoria: "Verdura", precioRef: 3200 },
  { nombre: "Berenjena", unidad: "kg", categoria: "Verdura", precioRef: 2900 },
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
