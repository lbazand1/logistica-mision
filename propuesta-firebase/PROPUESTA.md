# Propuesta: Logística Misión con base de datos en la nube (Firebase)

Propuesta de Gonzalo para Leo (20/12/2026). **No cambia nada de la app actual**: todo está en esta carpeta, dentro de la rama `sugerencias-gonza`. Leo decide si se hace, cómo y cuándo.

> Nota para el Claude de Leo: este documento es una propuesta y una especificación. No hay código de la app nueva todavía, solo la maqueta (`maqueta.html`, `maqueta.png`). Si Leo dice que sí, se puede construir a partir de lo que está acá, sobre el código actual (`app.js`, `parser.js`, `catalogo.js`).

## Por qué

Hoy los datos viven en el `localStorage` de cada celular, y se pasan de uno a otro con respaldos o con la planilla de Google por Apps Script. Para el equipo que compra (**Leo, Javier y Gonzalo**; Javier y Gonzalo con Android, Leo con iPhone) eso trae problemas:

- Los pedidos que se cargan en Recibir quedan en un solo celular. Si se pierde o se rompe, se pierden.
- Para ver lo mismo hay que juntar respaldos a mano.
- La planilla sirve de registro, pero no es una base de datos: se puede pisar, tiene columnas con fórmulas y la URL del script funciona como una llave que no se puede revocar fácil.

La propuesta es una **base de datos real y privada** que:

1. Guarda todo **en el teléfono** y funciona igual con o sin señal.
2. Cuando hay señal, **sube y baja los cambios sola**, y les llegan a los tres en segundos.
3. Solo deja entrar a **3 cuentas de Google**. Nadie más puede leer ni escribir, aunque tenga el link.

## Qué se usa: Cloud Firestore (Firebase)

- Base de datos de documentos de Google, pensada para apps de celular. No es una planilla.
- **Caché persistente en el teléfono** (IndexedDB): se lee y se escribe sin señal; las escrituras quedan en cola y se suben solas al volver la red. Las lecturas en vivo (`onSnapshot`) muestran los cambios de los otros al instante.
- **Firebase Authentication** con Google: cada uno entra una vez; la sesión queda guardada y la app abre sin señal.
- **Reglas de seguridad** en el servidor: solo los mails del equipo pueden leer o escribir.
- **Plan gratis (Spark)**, sin tarjeta: 1 GiB, 50.000 lecturas y 20.000 escrituras por día. Una misión de 9 días usa una fracción mínima. No se pausa por inactividad.

Alternativas que se miraron y por qué no: Dexie Cloud (bueno, pero empresa chica y el plan gratis es justo 3 usuarios), Supabase (no trae sincronización sin señal y el proyecto gratis se pausa a los 7 días sin uso), servidor propio (hay que mantenerlo), APK (Leo usa iPhone; una app web instalable anda en Android y en iPhone y se actualiza sola).

## Qué cambia para el que la usa

Ver `maqueta.png`. Resumen:

| Hoy | Con la propuesta |
|---|---|
| Pestañas Pedir, Recibir, Comprar, Resumen, Datos | **Pedidos** (antes Recibir), **Comprar**, **Resumen**, **Más** (Datos, catálogo, tiendas, menús). Pedir queda en la app de la misión, que ya manda el pedido en el formato que lee Recibir. |
| Cada celular ve lo suyo | Los tres ven lo mismo, con quién cargó cada cosa |
| Respaldo a mano cada noche | No hace falta: la nube es el respaldo. Igual queda «Descargar Excel / CSV» |
| Indicador de red | Indicador de sincronización: «Al día» o «Sin señal · 2 por subir» |
| Compras a la planilla por Apps Script | Opcional. Se puede seguir mandando, o exportar a Excel cuando se quiera |

Lo que ya hace bien la app se mantiene igual: leer el mensaje de WhatsApp (`parser.js`), sugerir cantidades por menú, precios con formato argentino, check list de entrega, reporte del día por mail, litros de agua por paraje.

## Modelo de datos (colecciones de Firestore)

Cada cosa que hoy es un elemento de un arreglo en `db` pasa a ser un documento. Se usan los mismos `id` que genera `uid()` hoy, así la migración no duplica nada.

```
equipo/{email}            nombre, rol ("compras" | "coordina")      ← se carga a mano en la consola
pedidos/{id}              paraje, fecha, personas, responsable, nota,
                          items: [{ id, nombre, cantidad, unidad }],
                          estado ("pendiente" | "completo" | "entregado"),
                          textoOriginal, creadoPor, creado, actualizado, borrado
compras/{id}              fecha, destino, item, unidad, cantidad, pUnit, costo,
                          tienda, origen, ticket, pagadoPor, obs, link,
                          pedidoId, pedidoItemId, creadoPor, creado, actualizado, borrado
catalogo/{id}             nombre, unidad, categoria, precioRef, litros, gramos, pesoPieza
tiendas/{id}              nombre, origen
destinos/{codigo}         nombre, paraje
menus/{id}                nombre, ingredientes: [{ item, gramos }]
```

- **Borrado suave**: en vez de borrar, se marca `borrado: true`. Así un celular que estaba sin señal no «revive» algo que otro borró, y se puede deshacer.
- **Conflictos**: cada compra es su propio documento, así que dos personas casi nunca editan lo mismo. Si pasa, gana el último cambio (por campo, usando `updateDoc`).
- `creadoPor` y `actualizado` usan el mail de quien entró y `serverTimestamp()`.

## Reglas de seguridad (borrador)

```
rules_version = '2';
service cloud.firestore {
  match /databases/{db}/documents {
    function delEquipo() {
      return request.auth != null
        && request.auth.token.email_verified == true
        && exists(/databases/$(db)/documents/equipo/$(request.auth.token.email));
    }
    match /equipo/{email} {
      allow read: if delEquipo();
      allow write: if false;            // solo desde la consola de Firebase
    }
    match /{coleccion}/{id} {
      allow read, write: if delEquipo() && coleccion != "equipo";
    }
  }
}
```

- La configuración de Firebase (`apiKey`, `projectId`…) va en el código y **puede ser pública**: no da acceso a nada. Lo que protege son estas reglas.
- **No va al repositorio**: ningún dato de pedidos, precios ni personas, ni la lista de mails del equipo (esa vive solo en la colección `equipo`).

## Cómo se conecta (técnico)

- SDK modular de Firebase para la web, cargado como módulo ES (sin paso de compilación, igual que hoy no hay).
- `initializeFirestore(app, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) })`.
- Lecturas con `onSnapshot` por colección, filtrando `borrado != true`. El indicador de sincronización usa `snapshot.metadata.hasPendingWrites` y `fromCache`.
- Entrada con `GoogleAuthProvider` y `signInWithRedirect`.
- **Publicar con Firebase Hosting** (gratis, `<proyecto>.web.app`) en lugar de GitHub Pages, para que el dominio de la app sea el mismo que el de la entrada con Google. Es lo que recomienda Google para que la entrada funcione bien en Safari/iPhone, que bloquea el almacenamiento de terceros. El código sigue en este repositorio.
- El service worker actual se mantiene para que la app abra sin señal.

## Migración desde la versión actual

1. La versión nueva lee el `localStorage` viejo (`logistica-mision.v1`).
2. En **Más › Subir mis datos a la nube**, sube pedidos, compras, catálogo, tiendas, destinos y menús con sus mismos `id` (`setDoc` con `merge`). Si dos celulares suben lo mismo, no se duplica.
3. Se hace una vez en cada celular que ya tenga datos. Después el `localStorage` viejo queda como copia, sin uso.

## Pasos para ponerla en marcha (si Leo dice que sí)

1. **Crear el proyecto de Firebase** (lo hace el dueño, Leo o Gonzalo, en console.firebase.google.com): activar Authentication › Google y Cloud Firestore (región `southamerica-east1`, São Paulo).
2. Cargar los 3 mails en la colección `equipo`.
3. Construir la versión nueva **en una rama**, sin tocar `main`, sobre el código actual.
4. Probar con datos inventados en tres celulares (Android y iPhone), con y sin señal.
5. Publicar en Firebase Hosting y migrar los datos. La versión actual en GitHub Pages sigue andando mientras tanto.

Ideal: listo antes del 26/12, cuando Gonzalo viaja a Añatuya.

## Preguntas para Leo

1. ¿Te sirve la idea, o preferís seguir con la planilla?
2. ¿Quién es dueño del proyecto de Firebase: vos o Gonzalo?
3. ¿Querés que la versión nueva viva en este repositorio (otra rama) o en uno aparte?
4. ¿Seguimos mandando las compras a la planilla «Soporte Logístico» además de la base, o alcanza con exportar a Excel?

## Fuentes

- Precios de Firebase: https://firebase.google.com/pricing
- Firestore sin conexión: https://firebase.google.com/docs/firestore/manage-data/enable-offline
- Entrada con redirección en navegadores que bloquean almacenamiento de terceros: https://firebase.google.com/docs/auth/web/redirect-best-practices
