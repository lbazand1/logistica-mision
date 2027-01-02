# Sugerencias de Gonza para la app de logística (Misión Añatuya 2027)

Leo: revisé la app (versión del 16/12/2026). Está muy bien pensada para el monte: funciona sin señal, los pedidos salen por WhatsApp, lee pedidos escritos a mano, pasa las compras a la planilla y suma el agua por persona. Son sugerencias: tomá las que te sirvan y descartá las que no. La idea es ir corrigiéndola sobre la marcha.

---

## 1. Lo nuevo que más nos sirve: el pedido por menú

Hoy el paraje tiene que pensar producto por producto. La idea es al revés: **cada paraje elige sus comidas y la app arma el pedido sola.**

### Cómo lo haría el paraje

1. Elige el paraje, el día y cuántas personas son.
2. Toca las comidas que van a hacer (almuerzo, cena, merienda). Puede venir cargado el menú de la misión y que solo lo cambien si hace falta.
3. La app arma el pedido y sale por WhatsApp, como ahora.

### Lo importante: una bolsa por comida, no el total

Allá **no hay balanza**. Por eso el pedido que le llega a logística no dice "2 kg de carne picada". Dice **una bolsa por comida, con su cantidad y su plato**, para que en la carnicería la armen así y en el paraje sepan cuál usar en cada comida:

Ejemplo con nuestro menú real: **miércoles 6/1 en Vinal Esquina**, 15 misioneros más 3 de logística. Al almuerzo hay arroz con pollo y verduras, a la cena fideos con verduras, y fruta de postre en las dos comidas:

```
*PEDIDO MISIÓN*
Paraje: Vinal Esquina
Para: miércoles 6/1 · 18 personas (15 + 3 de logística)
---
POLLO (1 bolsa)
  Bolsa 1: 5,4 kg · Arroz con pollo y verduras (almuerzo)

CEBOLLA (2 bolsas, 2,2 kg en total)
  Bolsa 1: 1,1 kg · Arroz con pollo y verduras (almuerzo)
  Bolsa 2: 1,1 kg · Fideos con verduras (cena)

ZANAHORIA (2 bolsas, 2,2 kg en total)
  Bolsa 1: 1,1 kg · Arroz con pollo y verduras (almuerzo)
  Bolsa 2: 1,1 kg · Fideos con verduras (cena)

MORRÓN (2 bolsas, 1,4 kg en total)
  Bolsa 1: 0,8 kg · Arroz con pollo y verduras (almuerzo)
  Bolsa 2: 0,6 kg · Fideos con verduras (cena)

ZAPALLITO (1 bolsa)
  Bolsa 1: 1,8 kg · Fideos con verduras (cena)

FRUTA (2 bolsas, 36 en total)
  Bolsa 1: 18 · Postre del almuerzo
  Bolsa 2: 18 · Postre de la cena

ARROZ
  2 paquetes de 1 kg · Arroz con pollo y verduras (almuerzo)

FIDEOS
  5 paquetes de 500 g · Fideos con verduras (cena)
---
Nota: ...
```

*(Sale de las recetas de abajo multiplicadas por 18 personas y redondeadas hacia arriba: la carne y la verdura a 0,1 kg, la fruta a la unidad y lo envasado al paquete entero. El aceite y la sal van aparte, porque alcanzan para varios días.)*

**Criterio:**
- Lo que se **pesa** (carne, pollo, verdura, queso): una bolsa por comida, con los kilos escritos.
- Lo que se **cuenta** (fruta, pan, huevos): una bolsa por comida, en unidades. Así la fruta del almuerzo no se come en la merienda.
- Lo que viene **envasado** (arroz, fideos, latas, aceite): en paquetes enteros, diciendo para qué comida es. No hace falta separar en bolsas.

Arriba de cada producto conviene poner el total ("3 bolsas, 2 kg en total"), porque el comerciante cobra el total. Abajo va el detalle por bolsa, para el que arma las bolsas y para el paraje.

### Qué necesita la app para esto

- **Recetas**: cada comida con su cantidad por persona (ejemplo: fideos con verduras = 120 g de fideos, 100 g de zapallito, 60 g de zanahoria, 60 g de cebolla y 30 g de morrón; ver la tabla de abajo). Que se puedan **corregir desde la app**, como hoy el catálogo: el primer día vamos a ver que nos quedamos cortos o que sobra.
- **Redondeo práctico**: carne y verdura a 0,1 kg; fruta, pan y huevos a la unidad; envasados al paquete entero, hacia arriba.
- **Menú de la misión cargado de entrada**, con las recetas de abajo.
- **Poder agregar cosas sueltas** que no son de una comida (repelente, papel higiénico, garrafa), como hoy en "Otros productos".
- **En Recibir y Comprar**: que se vean las bolsas con su plato y se pueda tildar cada bolsa al comprarla. Ojo: hoy el lector de pedidos toma "3 | kg | Carne picada" como nombre del producto. Si se agrega el plato, hay que ajustarlo para que no lo confunda con un producto nuevo.


### Recetas de nuestro menú (cantidades por persona)

Son las del HTML del menú de Gonza (*Menu mision Anatuya 2027.html*), armadas con porciones comunes. **Son un borrador para corregir con quien cocina**, así que conviene que se puedan cambiar desde la app.

| Comida | Por persona |
|---|---|
| Arroz con milanesa | arroz 100 g · 2 milanesas |
| Salpicón de atún | ½ lata de atún · papa 200 g · zanahoria 80 g · 1 huevo · ¼ lata de arvejas · mayonesa 30 g |
| Arroz con jardinera y lentejas | arroz 80 g · lentejas 50 g · ¼ lata de jardinera · cebolla 50 g |
| Arroz con pollo y verduras | arroz 100 g · pollo 300 g · cebolla 60 g · morrón 40 g · zanahoria 60 g |
| Revuelto gramajo | papa 250 g · zapallito 150 g · 2 huevos · cebolla 80 g |
| Fideos con verduras | fideos 120 g · zapallito 100 g · zanahoria 60 g · cebolla 60 g · morrón 30 g |
| Sándwich de pollo y verduras | pan 150 g · pollo 200 g · tomate 80 g · lechuga 30 g · mayonesa 20 g |
| Arroz con jardinera y atún | arroz 100 g · ¼ lata de jardinera · ⅓ lata de atún · cebolla 50 g |
| Fruta (postre) | 1 fruta |
| Desayuno *(propuesta, no está en el menú)* | leche en polvo 25 g · 1 saquito · azúcar 20 g · pan 100 g · dulce 30 g |
| Merienda *(propuesta, no está en el menú)* | leche en polvo 25 g · 1 saquito · azúcar 20 g · galletitas 60 g · dulce 20 g |

Además, por cada almuerzo o cena: unos 7 ml de aceite y 2 g de sal por persona.

Tamaños que tomamos: atún en lata de 170 g, jardinera y arvejas en lata de 350 g, arroz en paquete de 1 kg y fideos en paquete de 500 g. Ojo: el pollo está calculado con hueso (300 g por persona); si viene en pechuga sin hueso, alcanza con menos.

---

## 2. Datos compartidos aunque no haya señal

### El problema

Hoy cada celular ve solo lo suyo y hay que mandarse el respaldo a mano. Además, al importar solo se suma lo nuevo: si alguien corrige o borra una compra, en el otro celular queda la versión vieja. En los parajes la señal va y viene, así que lo que necesitamos es esto:

- **Cargar sin señal**, como hoy.
- **Que suba sola** cuando el celular agarra señal, sin que nadie tenga que acordarse.
- **Que no se dupliquen** las cosas aunque se mande dos veces.
- **Que las correcciones y los borrados lleguen** a todos los celulares.
- Que Leo, Javier y Gonza vean **los gastos al día**, incluso desde la compu.

### Google Sheets o un servidor gratuito

| | **Google Sheets + Apps Script** | **Firebase (Firestore)** | **Supabase** |
|---|---|---|---|
| Costo | Gratis | Gratis (plan Spark, nos sobra) | Gratis, pero **pausa el proyecto si pasa una semana sin uso**: justo lo que puede pasar entre la preparación y la misión |
| Sin señal | Hay que programar la cola (unas 100 líneas) | **La trae hecha**: guarda sin señal y sube sola | Hay que programar la cola |
| Ver los números | **Directo en la planilla**, desde cualquier celular o compu, con las mismas columnas que ya usa Leo | Hay que armar una exportación o una pantalla | Hay que armar una exportación o una pantalla |
| Cambios en la app | Chicos: se agrega la cola y se sigue usando `localStorage` | Grandes: los datos pasan a vivir en Firestore, con cuenta, reglas de seguridad y librería externa | Medianos a grandes |
| Velocidad | Lenta (1 a 3 s por envío); no importa para este volumen | Rápida y en vivo | Rápida |
| Mantenimiento | Mínimo; lo entiende cualquiera que use planillas | Consola de Firebase, reglas, cuotas | Consola, base de datos, pausas |

### Recomendación: Google Sheets + Apps Script, con una "bandeja de salida" en el celular

**Por qué:**
- Somos pocos y cargamos poco: unas decenas de compras por día. No necesitamos tiempo real.
- La planilla ya es la herramienta de Leo, y la app ya copia con sus columnas.
- Los tres podemos ver los gastos sin abrir la app, incluso desde la compu.
- No se pausa y no depende de aprender una plataforma nueva.

Firebase sería la opción si más adelante la usan muchos celulares a la vez o hace falta ver los cambios al instante. Supabase la descartaría por la pausa automática.

### Cómo funcionaría

**1. Cada cosa tiene su DNI.**
Cada compra, pedido o receta tiene un `id` único, que la app ya genera, y dos datos nuevos:
- `modificado`: fecha y hora del último cambio.
- `borrado`: sí o no.

Nada se borra de verdad, solo se marca como borrado. Así el borrado también viaja a los otros celulares y queda el rastro para la rendición.

**2. La bandeja de salida (cola local).**
- Cada vez que se guarda, corrige o borra algo, además de guardarlo como hoy, se anota en `pendientes` (en el mismo `localStorage`).
- Si la misma compra se corrige tres veces antes de tener señal, en la bandeja queda **solo la última versión**: se reemplaza por `id`.
- La bandeja se vacía solo cuando la planilla confirma que recibió cada cosa.

**3. Subida automática, sin acordarse.** La app intenta subir lo pendiente:
- al abrirse;
- cuando el celular avisa que volvió la señal (evento `online`);
- después de cada guardado;
- y cada 2 minutos mientras está abierta y hay pendientes.

Detalles importantes:
- **No hay que confiar en el aviso "con señal"**: en el monte el celular dice que tiene datos y no carga nada. Hay que intentar igual, con un límite de unos 15 segundos.
- Si falla, se reintenta más tarde, espaciando los intentos (30 s, 1 min, 2 min, 5 min).
- Con la app cerrada no sube. Sube la próxima vez que alguien la abra. Si se quiere que suba con la app cerrada, en Chrome de Android existe la "sincronización en segundo plano" del service worker. Para eso la bandeja tiene que estar en IndexedDB en vez de `localStorage`. Lo dejaría para una segunda etapa.

**4. En la planilla (Apps Script), sin duplicados.** Por cada cosa que llega:
- Busca la fila por `ID`.
- **Si no existe**, la agrega.
- **Si existe y lo que llega es más nuevo** (`modificado` mayor), la reemplaza.
- **Si lo que llega es más viejo o igual**, no hace nada.

Mandar lo mismo dos veces no hace daño: por eso no hay duplicados, aunque se corte la señal en el medio. Hay que usar `LockService` para que dos celulares que suben a la vez no se pisen. Responde con la lista de `id` aceptados, y el celular saca de la bandeja solo esos.

**5. Bajar lo de los otros.**
- Después de subir, el celular pide "lo que cambió desde la última vez" (`doGet?desde=...`).
- Para medir ese "desde", la planilla anota la hora en que recibió cada fila (columna `recibido`), porque los relojes de los celulares pueden estar desfasados.
- Al bajar, el celular aplica la misma regla: gana la versión con `modificado` más nuevo.

**6. Choques (dos personas corrigen lo mismo).**
- Gana la última corrección. Con tres personas alcanza.
- La regla práctica: cada compra la corrige quien la cargó. Cada pedido lo arma el paraje, y logística solo marca lo comprado.

**7. Que se vea que funciona.** En la barra de arriba, en vez de "Con señal / Sin señal":
- "⏳ 3 pendientes de subir", o
- "✓ Todo subido · 14:32".

Esto da tranquilidad y permite saber de un vistazo si un celular quedó atrasado.

**8. Los pedidos de los parajes.**
- Si el celular del paraje tiene la app con sincronización, el pedido sube solo.
- Igual conviene dejar el **WhatsApp como respaldo**, con una línea `ID: ...` en el mensaje.
- Si el pedido llega por los dos caminos, al pegarlo en Recibir la app reconoce el `ID` y no lo duplica.

### La planilla

- Pestañas que maneja **solo la app**: `Compras (app)`, `Pedidos (app)` y, si se usan, `Recetas (app)`. **No se editan a mano**: un cambio a mano no vuelve a los celulares y se puede pisar en la siguiente subida.
- Las cuentas, gráficos y rendiciones van en **otras pestañas** que leen de esas, filtrando las filas con `borrado = sí`.
- El "Copiar para la planilla" y el respaldo manual quedan como **plan B**.

### Qué le tocaría hacer a Leo

1. **En la planilla**: crear las pestañas `(app)` con las columnas de hoy, más `modificado`, `borrado`, `recibido` y `dispositivo`.
2. **Apps Script** (Extensiones > Apps Script):
   - `doPost` para recibir, con la regla del punto 4 y `LockService`.
   - `doGet` para devolver lo cambiado desde una fecha.
   - Publicarlo como aplicación web: "Ejecutar como: yo", "Acceso: cualquier persona".
   - Desde la app, mandar el JSON con `Content-Type: text/plain`, para evitar problemas de permisos del navegador (CORS).
3. **Clave del equipo**: el script solo acepta envíos que traigan una clave. **La clave y la dirección del script no van en el código**, porque el repositorio es público. Se cargan una vez en la pestaña Datos de cada celular.
4. **En la app**:
   - Agregar `modificado` y `borrado` a compras, pedidos y recetas.
   - Cambiar "Borrar" por "marcar como borrado".
   - Armar la bandeja `pendientes`, la función `sincronizar()` con sus disparadores (punto 3) y el indicador de arriba.
   - Al bajar, combinar por `id` y `modificado`.
   - La primera vez, marcar todo lo que ya hay en el celular como pendiente, para que suba.
5. **Probar en modo avión**, con dos celulares:
   - Cargar tres compras sin señal, prender los datos y ver que suban solas.
   - Cortar la señal a mitad de una subida y ver que no se dupliquen.
   - Corregir una compra en un celular y ver que cambie en el otro.
   - Borrar una compra y ver que desaparezca en el otro.
   - Cargar en los dos celulares a la vez.
   - Mandar el mismo pedido por la app y por WhatsApp, y ver que quede uno solo.

---

## 3. Urgente (antes de usarla en serio)

- **Precios con punto de miles**: si alguien escribe "1.500" (sin coma), la app lo toma como 1,5 pesos. Con "1.500,50" anda bien. Es fácil que pase en el súper.
- **Datos compartidos sin señal**: ver la sección 2.
- **Modo paraje**: el responsable del paraje hoy ve todas las pestañas (Comprar, Resumen, Datos, "Borrar todo"). Mejor que al abrir elija "soy de un paraje" o "soy de logística" y vea solo lo suyo.
- **Pasar el repositorio de público a privado.** Hoy cualquiera puede ver el código, y la app va a manejar datos y plata de la misión. Se cambia en GitHub: *Settings → General → Danger Zone → Change visibility → Make private*.
  **Ojo antes de hacerlo:** con una cuenta gratuita de GitHub, un repositorio privado **no puede publicarse en GitHub Pages**, así que el link `lbazand1.github.io/logistica-mision` dejaría de andar. Opciones:
  - pasarlo a privado y publicar la app gratis en **Netlify** o **Cloudflare Pages**, conectados al repositorio privado (el link cambia una sola vez);
  - o dejarlo público, pero sin poner nunca en el código claves, direcciones del script ni datos de gente (ver la sección 2).

## 4. Conviene

- **Catálogo**: faltan cosas del menú (lentejas, zapallito, fruta, milanesas, pan rallado) y básicos (sal, yerba, azúcar, mate cocido, garrafa).
- **Plata**: presupuesto frente a lo gastado, lo que entró (rifa, aportes) y "a quién hay que devolverle cuánto" (hoy está "quién pagó", que es la base).
- **Foto del ticket** junto a la compra.
- **Textos en "vos"**: hoy dice "Marca", "Pon", "Haz", "pégalo". Para acá conviene "Marcá", "Poné", "Hacé", "pegalo".
- **Abrir rápido con poca señal**: hoy la app intenta primero bajar de internet y, con señal mala, puede tardar en abrir. Conviene que abra con lo guardado y se actualice después.

## 5. Más adelante

- **APK**: en Android, instalarla desde Chrome ya deja el ícono y funciona como app. Si igual queremos APK, se puede armar envolviendo la misma página, sin rehacer nada. Para eso conviene agregar el ícono también en PNG (192 y 512 px).
- **Subida con la app cerrada** (sincronización en segundo plano): ver la sección 2, punto 3.


## 6. Propuesta (27/12): 10 productos para el catálogo

> Para Leo, o para el Claude de Leo: esto es solo una propuesta. Leé, decidí si lo integrás y cómo. No hace falta tocar nada de lo que ya hiciste.

La app de la misión (Menú y pedido de comida, en la web de la parroquia) manda los pedidos por WhatsApp con tu formato `cant | unidad | producto`. Tu Recibir ya reconoce casi todo, incluidos los nombres nuevos del 24/12. Faltan estos 10, que llegan pero no se suman solos porque no están en `CATALOGO_INICIAL`:

| Producto (nombre exacto que manda la app) | Unidad | Categoría sugerida | gramos |
|---|---|---|---|
| Sal 500g | u. | Almacén | 500 |
| Azúcar 1kg | u. | Almacén | 1000 |
| Yerba 1kg | u. | Almacén | 1000 |
| Mate cocido (caja de saquitos) | u. | Almacén | |
| Dulce de leche 400g | u. | Almacén | 400 |
| Mermelada 400g | u. | Almacén | 400 |
| Fósforos | u. | Limpieza e higiene | |
| Detergente | u. | Limpieza e higiene | |
| Esponja | u. | Limpieza e higiene | |
| Garrafa | u. | Limpieza e higiene | |

Sin precio de referencia, porque no figuran en las planillas de julio. Las categorías son una sugerencia: la garrafa y los fósforos pueden ir donde te quede mejor.

Si lo querés sumar, una forma posible (ya probada en Chrome con una base nueva y con una vieja en migración 6):

```js
// catalogo.js, dentro de CATALOGO_INICIAL
{ nombre: "Sal 500g", unidad: "u.", categoria: "Almacén", gramos: 500 },
{ nombre: "Azúcar 1kg", unidad: "u.", categoria: "Almacén", gramos: 1000 },
{ nombre: "Yerba 1kg", unidad: "u.", categoria: "Almacén", gramos: 1000 },
{ nombre: "Mate cocido (caja de saquitos)", unidad: "u.", categoria: "Almacén" },
{ nombre: "Dulce de leche 400g", unidad: "u.", categoria: "Almacén", gramos: 400 },
{ nombre: "Mermelada 400g", unidad: "u.", categoria: "Almacén", gramos: 400 },
{ nombre: "Fósforos", unidad: "u.", categoria: "Limpieza e higiene" },
{ nombre: "Detergente", unidad: "u.", categoria: "Limpieza e higiene" },
{ nombre: "Esponja", unidad: "u.", categoria: "Limpieza e higiene" },
{ nombre: "Garrafa", unidad: "u.", categoria: "Limpieza e higiene" },

// app.js, en migrar(d), después de la migración 6: suma solo los que falten
if (d.migracion < 7) {
  ["Sal 500g", "Azúcar 1kg", "Yerba 1kg", "Mate cocido (caja de saquitos)", "Dulce de leche 400g", "Mermelada 400g",
    "Fósforos", "Detergente", "Esponja", "Garrafa"].forEach(function (n) {
    var ci = CATALOGO_INICIAL.find(function (x) { return x.nombre === n; });
    if (ci && !d.catalogo.some(function (x) { return Parser.normalizar(x.nombre) === Parser.normalizar(n); })) d.catalogo.push(Object.assign({ id: uid() }, ci));
  });
  d.migracion = 7;
}
// y subir VERSION en sw.js
```

No va la leche en polvo: en la misión se usa leche larga vida («Leche 1 L», que ya está). El repelente ya lo tenés como «Repelente de mosquitos».

---

Cualquier cosa lo hablamos. ¡Gracias por el laburo, Leo!
— Gonza
