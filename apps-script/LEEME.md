# Guardar las compras en Google Sheets

La app manda cada compra a la hoja **Compras** de la planilla "Soporte Logístico - Misión enero 2027".
Se manda sola cuando hay señal; sin señal queda pendiente en el celular y sale después.
En Datos hay un botón "Enviar ahora" para forzarlo.

## Instalar el script (una sola vez, desde una computadora)

1. Abre la planilla y entra a **Extensiones > Apps Script**.
2. Borra lo que haya en el editor y pega todo el archivo `Codigo.gs`. Toca **Guardar**.
3. Toca **Implementar > Nueva implementación**. En el engranaje elige **Aplicación web**.
   - Ejecutar como: **Yo**
   - Quién tiene acceso: **Cualquier usuario**
4. Toca **Implementar** y autoriza el acceso con tu cuenta de Google.
   Google avisa que la app no está verificada porque es tuya: entra en "Configuración avanzada" y sigue.
5. Copia la **URL de la aplicación web** (termina en `/exec`).
6. En la app, pestaña **Datos > Google Sheets**, pega la URL y toca **Probar conexión**.
   Hazlo en cada celular que cargue compras.

## Qué hace

- Escribe solo en las columnas que se llenan a mano (Fecha, Destino, Ítem, Precio unitario, Cantidad,
  Tienda, Localidad, N° de ticket, Quién pagó, Observación). ID, Unidad, Costo y Litros de agua
  los siguen calculando las fórmulas de la planilla.
- Agrega una columna oculta **O "ID app"** para no duplicar compras: si una compra se edita en la app,
  se actualiza su fila; si se borra en la app, se borra su fila.
- Si el producto no está en el Catálogo de la planilla, la columna Unidad queda vacía y la unidad
  se anota en Observación.

## Cuidado

- Quien tenga la URL puede agregar filas: no la publiques en el repositorio ni la compartas fuera del equipo.
- Si cambias el código del script, usa **Implementar > Administrar implementaciones > Editar > Nueva versión**
  para que la URL siga siendo la misma.
