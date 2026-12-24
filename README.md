# Logística Misión

App para el equipo de logística de la misión (Añatuya, enero 2027). Sirve para:

- **Pedir:** el responsable de cada paraje arma el pedido del día siguiente tocando productos y lo manda por WhatsApp. Funciona sin señal; el mensaje sale cuando hay. Muestra una vista previa del pedido, deja pedir verduras por piezas con tamaño chica, mediana o grande (las pasa a kilos con un peso promedio, y el mensaje conserva las piezas y el tamaño) y sugiere cantidades a partir de un menú y la cantidad de personas. El repelente, el atún y la carne picada se piden sin variantes ("Repelente de mosquitos", "Atún", "Carne picada"): la marca o el tipo se elige al comprar y el consumo se cuenta junto. Los nombres de los productos son los del Catálogo de la planilla.
- **Recibir:** quien coordina pega el mensaje de WhatsApp (el de la app o uno escrito a mano, como "3 kg de papa, fideos x4") y la app lo ordena en una lista. En cada pedido guardado, "Mandar check list de entrega" arma un texto corto para WhatsApp con lo que se compró para ese paraje, lo que no va y lo que va de más, para que el responsable marque lo que recibió.
- **Comprar:** en el pueblo, se marca cada producto de la lista con precio, cantidad, tienda, lugar, ticket y quién pagó. Al final del día, el botón "Mandar reporte del día por mail" abre el correo del celular con el resumen de gastos (total, por paraje, quién pagó y detalle) para tocar Enviar. El mail de destino se pone en Datos. Las compras se mandan solas a la hoja Compras de la planilla de enero cuando hay señal (ver apps-script/LEEME.md).
- **Resumen:** gasto por día y paraje, por producto, litros de agua por paraje (y por persona) y cuánto pagó cada uno.
- **Datos:** copiar las compras para pegarlas en la planilla de logística (mismas columnas que la hoja Compras), descargar CSV y juntar los datos de los dos celulares que compran.

## Cómo funciona por dentro

- Es una página web común (HTML, CSS y JavaScript), sin servidor ni base de datos. Se publica gratis con GitHub Pages.
- Los datos quedan guardados **solo en cada celular** (no se suben a GitHub ni a internet). Por eso conviene mandar un respaldo al otro celular cada noche desde **Datos**.
- La primera vez hay que abrirla con señal. Después se puede "instalar" en la pantalla de inicio y abre sin señal.

## Archivos

| Archivo | Qué tiene |
|---|---|
| `index.html` | La página principal |
| `app.js` | Toda la lógica de las pestañas |
| `parser.js` | Lee los pedidos escritos en WhatsApp |
| `catalogo.js` | Productos, tiendas y parajes iniciales (sacados de la misión de invierno) |
| `styles.css` | Colores y tamaños |
| `sw.js` | Hace que la app abra sin señal |
| `manifest.webmanifest`, `icon.svg` | Nombre e ícono al instalarla en el celular |
| `GUIA-GITHUB.md` | Guía para subir y publicar la app desde cero |

## Cambiar algo

- Productos, tiendas y parajes se pueden editar desde la propia app (pestaña **Datos**), sin tocar código.
- Si cambias un archivo, sube el número de `VERSION` en `sw.js` (por ejemplo de `v1` a `v2`) para que los celulares descarguen la versión nueva.
