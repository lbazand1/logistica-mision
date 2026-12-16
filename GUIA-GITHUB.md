# Guía de GitHub desde cero

GitHub es un sitio donde se guardan proyectos de código. Guarda cada cambio con su fecha y autor, permite trabajar entre varias personas y, con **GitHub Pages**, publica gratis una página web como esta app.

Todo se puede hacer desde el navegador, sin instalar nada.

## Palabras que vas a ver

- **Repositorio (repo):** la carpeta del proyecto en GitHub.
- **Commit:** un cambio guardado, con un mensaje que explica qué se hizo.
- **Rama (branch):** una copia del proyecto para probar cambios sin tocar la principal (`main`).
- **Pull request (PR):** pedido para sumar los cambios de una rama a `main`. Sirve para que otra persona los revise antes.
- **Issue:** una nota de tarea o problema ("agregar el paraje X", "no suma bien el agua").

## 1. Crear la cuenta (una sola vez)

1. Entra a <https://github.com/signup>.
2. Usa tu correo, elige un nombre de usuario (va a aparecer en la dirección de la app, por ejemplo `mi-usuario`) y confirma el correo.
3. El plan **Free** alcanza.

## 2. Crear el repositorio

1. Arriba a la derecha: **+** → **New repository**.
2. Nombre: `logistica-mision`.
3. Elige **Public**. GitHub Pages es gratis solo en repos públicos. Se ve el código, **no** los datos de compras, que quedan en cada celular.
4. Marca **Add a README file** y toca **Create repository**.

## 3. Subir los archivos

1. Descomprime `logistica-mision-app.zip` en la computadora.
2. En el repo: **Add file** → **Upload files**.
3. Arrastra **todos los archivos** de la carpeta (no la carpeta en sí). El README que ya existe se reemplaza.
4. Abajo, en el mensaje, escribe algo como `Primera versión de la app` y toca **Commit changes**.

## 4. Publicar la app gratis (GitHub Pages)

1. En el repo: **Settings** → **Pages** (menú de la izquierda).
2. En **Source** elige **Deploy from a branch**. En **Branch** elige `main` y `/ (root)`. Toca **Save**.
3. Espera uno o dos minutos y recarga. Arriba aparece la dirección, del tipo `https://TU-USUARIO.github.io/logistica-mision/`.

## 5. Instalar en el celular

1. Abre esa dirección en Chrome (Android) o Safari (iPhone), **con señal**.
2. Chrome: menú ⋮ → **Agregar a la pantalla principal**. Safari: botón compartir → **Agregar a inicio**.
3. Ábrela una vez desde el ícono. Desde ahí funciona sin señal.
4. Cada persona pone su nombre en **Datos**. Los responsables de parajes cargan el número de quien recibe los pedidos en el campo de WhatsApp.

## 6. Hacer un cambio

1. Abre el archivo en GitHub y toca el lápiz (**Edit**).
2. Cambia lo que necesites.
3. **Commit changes** con un mensaje claro.
4. Si cambiaste código, sube también la `VERSION` en `sw.js` (de `v1` a `v2`) para que los celulares tomen la versión nueva.
5. En uno o dos minutos la app publicada se actualiza sola.

Para ver qué cambió y quién: pestaña **Commits** (o el reloj **History** en cada archivo). Cualquier cambio se puede volver atrás.

## 7. Trabajar con otra persona

1. **Invitarlo:** Settings → **Collaborators** → **Add people** → su usuario de GitHub. Él acepta la invitación desde su correo.
2. **Anotar ideas y problemas:** pestaña **Issues** → **New issue**. Por ejemplo "Agregar paraje nuevo" o "Que el resumen muestre el agua por semana".
3. **Cambios con revisión (cuando se animen):** al editar un archivo, en vez de guardar en `main` elige **Create a new branch** → **Propose changes**. Eso abre un **Pull request**; el otro lo mira, comenta y toca **Merge** si está bien.

## 8. Probar en la computadora sin publicar

Abre `index.html` con doble clic. Todo funciona menos el modo sin señal, que solo se activa desde la dirección publicada.

## Si algo falla

- **La app no muestra el cambio:** cierra la app y vuelve a abrirla con señal; revisa que subiste la `VERSION` en `sw.js`.
- **Pages no muestra la dirección:** revisa que el repo sea público y que en Pages esté `main` y `/ (root)`.
- **Se borró algo:** en **Commits** abre la versión anterior y copia el archivo de ahí.
