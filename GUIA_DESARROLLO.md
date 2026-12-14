# Especificación Técnica · Sprint 4: Confirmación modal y borrado de usuarios (`DELETE`)

**Módulo:** Desarrollo Web en Entorno Cliente (2.º DAW)  
**Modalidad:** Desarrollo autónomo sobre repositorio base (Sesión 4)  
**Base de partida:** Solución funcional de la Sesión 3 (`async/await` + arquitectura por capas)

---

## 1. Contexto del encargo

Te incorporas al desarrollo del **Panel de Usuarios**, una aplicación web estructurada en capas (`config`, `services`, `views`, `controllers` y puntos de entrada `main-s1.js` / `main-s2.js`). Hasta la sesión anterior, la aplicación únicamente realizaba consultas de lectura (`GET`) para mostrar el listado de usuarios en `tabla.html` y el panel concurrente en `promesas.html`.

Tu objetivo en este encargo es **implementar la funcionalidad de borrado de usuarios (`DELETE /users/{id}`) previa confirmación mediante SweetAlert2**, manteniendo intacta la separación de responsabilidades del proyecto y haciendo que ambas vistas (`tabla.html` y `promesas.html`) compartan exactamente la misma lógica sin duplicar código.

### Lo que ya está preparado en el repositorio
* **Dependencia externa:** `tabla.html` y `promesas.html` ya incluyen el `<script>` de **SweetAlert2 v11** desde jsDelivr antes de cargar los módulos ES.
* **Identificadores en el DOM:** `pintarFilaUsuario()` en `js/views/usuariosView.js` ya asigna el atributo `data-id` tanto a cada fila `<tr>` como a sus botones de acción (`btn-editar` y `btn-borrar`).
* **Contratos de funciones:** Los archivos y firmas de las funciones que debes completar ya están declarados con sus correspondientes comentarios **JSDoc**.

### Alcance del sprint: botón `Borrar` vs. botón `Editar`
* En esta fase debes centrarte **exclusivamente** en el flujo completo de **Borrar** (`confirmarYBorrar`).
* El botón **Editar** (`btn-editar`) queda intencionadamente deshabilitado (`disabled`) en la interfaz y su *hook* (`prepararEdicion`) queda preparado en firma y JSDoc. **No habilites ni implementes el botón Editar hasta recibir el visto bueno técnico sobre tu desarrollo del borrado.**

---

## 2. Reglas de arquitectura (obligatorias)

Se evaluará específicamente que respetes las fronteras entre capas:

1. **Capa de servicios (`apiService.js`, `usuariosService.js`):**
   * Solo realiza peticiones HTTP, valida códigos de estado (`respuesta.ok`) y valida tipos de entrada/salida.
   * **Prohibido** importar `alertasView.js`, acceder a `document` o manipular nodos del DOM desde un servicio.
2. **Capa de vistas (`usuariosView.js`, `alertasView.js`):**
   * Es la única capa que interactúa con el DOM o con la librería `globalThis.Swal`.
   * **Prohibido** realizar llamadas a `fetch` o conocer las URLs de `config/api.js`.
   * Todos los textos externos o mensajes deben inyectarse de forma segura (propiedad `text` en SweetAlert2, nunca `html`).
3. **Capa de controladores (`usuariosController.js`):**
   * Orquesta el flujo entre vistas y servicios, gestiona el estado de bloqueo de la interfaz y captura excepciones.
   * **Prohibido** llamar directamente a `fetch` o construir elementos HTML (`createElement`, `querySelector`) dentro del controlador.
4. **Puntos de entrada (`main-s1.js`, `main-s2.js`):**
   * Registran los eventos globales una sola vez al inicializar la página.

---

## 3. Hoja de ruta de implementación

Completa los métodos marcados con `// TODO` respetando la firma y el contrato JSDoc de cada archivo:

### Paso 1 · Capa HTTP y servicio de usuarios
1. **`js/services/apiService.js` → `solicitar(url, opciones = {})`**
   * Ejecuta `fetch(url, opciones)`.
   * Comprueba `respuesta.ok`; si es `false` (ej. `404` o `500`), lanza un `Error` descriptivo con el código HTTP y la URL.
   * Devuelve el objeto `Response` sin consumir su cuerpo (una respuesta `DELETE` puede venir vacía o con estado `204 No Content`).
   * *Opcional recomendado:* refactoriza `obtenerJson(url)` para que utilice `solicitar(url)` internamente manteniendo su validación de array.
2. **`js/services/usuariosService.js` → `borrarUsuario(id)`**
   * Valida que `id` sea un entero positivo seguro (`Number.isSafeInteger(id) && id > 0`).
   * Llama a `solicitar(`${URL_USUARIOS}/${id}`, { method: "DELETE" })`.

### Paso 2 · Adaptador de diálogos modales
3. **`js/views/alertasView.js` → `obtenerSwal()`, `confirmar(...)`, `informar(...)`**
   * `obtenerSwal()` comprueba que `typeof globalThis.Swal?.fire === "function"`; si el CDN falló o fue bloqueado, lanza un `Error`.
   * `confirmar(titulo, texto, accion)` muestra un diálogo de advertencia (`icon: "warning"`) con botón de confirmación y botón `"Cancelar"` (`focusCancel: true`) y devuelve un `boolean` (`resultado.isConfirmed`).
   * `informar(titulo, texto, icono)` muestra un diálogo informativo usando `text` (nunca `html`) y devuelve la promesa de `Swal.fire()`.

### Paso 3 · Vista de usuarios y delegación de eventos
4. **`js/views/usuariosView.js` → `escucharAcciones(alBorrar, alEditar)`**
   * Registra **un único *listener* `click`** sobre `#cuerpo-tabla` (`<tbody>`).
   * Usa `evento.target.closest("button.btn-borrar, button.btn-editar")` para soportar clics sobre elementos internos del botón.
   * Ignora clics fuera de los botones, botones fuera de `#cuerpo-tabla` o botones con `boton.disabled === true`.
   * Extrae `Number(boton.dataset.id)`, valida que sea un entero seguro positivo y llama a `alBorrar(id)` si tiene clase `btn-borrar` (dejando preparado `alEditar(id)` si tiene `btn-editar` y está habilitado).
5. **`js/views/usuariosView.js` → `bloquearAcciones(bloqueado)`**
   * Habilita o deshabilita todos los botones `button.btn-borrar` dentro de `#cuerpo-tabla` según `bloqueado`.
   * Mantén `button.btn-editar` deshabilitado (`disabled = true`) hasta la siguiente fase.
6. **`js/views/usuariosView.js` → `quitarUsuario(id)`**
   * Localiza la fila `tr[data-id="${id}"]` dentro de `#cuerpo-tabla` y la elimina del DOM con `.remove()`.
   * Cuenta cuántas filas `tr[data-id]` quedan visibles: si es `0`, muestra el mensaje `"No hay usuarios disponibles."` con `mostrarMensaje(...)`.
   * Actualiza `#estado-carga` mediante `mostrarEstado(...)` indicando el nuevo número de usuarios visibles.

### Paso 4 · Orquestación e inicialización
7. **`js/controllers/usuariosController.js` → `confirmarYBorrar(id)`**
   * Evita ejecuciones simultáneas mediante la variable de estado `borrando`.
   * Bloquea el botón de recarga (`bloquearRecarga(true)`) y los botones de borrado (`bloquearAcciones(true)`).
   * Solicita confirmación al usuario mediante `confirmar(...)`. Si cancela (`!aceptado`), finaliza sin enviar `DELETE` ni mostrar error.
   * Si confirma, llama a `await borrarUsuario(id)` y, solo si tiene éxito, elimina la fila con `quitarUsuario(id)`.
   * En `catch`, registra el error, actualiza el estado y muestra una alerta de error con `informar(...)`.
   * En `finally`, restablece `borrando = false` y desbloquea los controles (`bloquearAcciones(false)` y `bloquearRecarga(false)`).
   * Tras cerrar el bloque `try/catch/finally` con éxito, muestra la alerta `"success"` con `informar(...)` (separada del `try` HTTP para no confundir un fallo del modal con un fallo del servidor).
8. **`js/main-s1.js` y `js/main-s2.js`**
   * Llama a `escucharAcciones(confirmarYBorrar, prepararEdicion)` **una única vez** al arrancar la aplicación (nunca dentro de `cargarUsuarios` ni `cargarPanelCompleto`).

---

## 4. Criterios de aceptación (verificación en DevTools)

Antes de dar por finalizada la tarea, comprueba todos estos escenarios en **ambas páginas** (`tabla.html` y `promesas.html`) con las herramientas de desarrollo abiertas (`F12`):

| Escenario                    | Acción a realizar                                                                             | Comportamiento esperado                                                                                                           |
| :--------------------------- | :-------------------------------------------------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------- |
| **1. Carga inicial**         | Abrir `tabla.html` y `promesas.html`.                                                         | Se cargan 10 usuarios (y 5 publicaciones en `promesas.html`). Botones *Borrar* activos y *Editar* deshabilitados.                 |
| **2. Cancelación**           | Pulsar *Borrar* en un usuario y pulsar *Cancelar* o `Esc`.                                    | En **Network (Fetch/XHR)** no aparece ninguna petición `DELETE`. La fila sigue en la tabla y los botones vuelven a habilitarse.   |
| **3. Borrado confirmado**    | Pulsar *Borrar* y confirmar (*Sí, borrar*).                                                   | Se envía **un único** `DELETE /users/{id}` con estado `200`. Desaparece esa fila, el contador baja a 9 y aparece alerta de éxito. |
| **4. Persistencia simulada** | Pulsar *Volver a cargar* tras borrar una fila.                                                | El usuario vuelve a aparecer (JSONPlaceholder no persiste escrituras).                                                            |
| **5. Recargas múltiples**    | Pulsar *Volver a cargar* 3 veces y luego borrar 1 usuario.                                    | Solo se ejecuta **una** petición `DELETE` (no hay *listeners* duplicados en `tbody`).                                             |
| **6. Vaciado completo**      | Borrar sucesivamente los 10 usuarios de la tabla.                                             | Aparece una fila informativa indicando que no hay usuarios disponibles y el contador marca `0`.                                   |
| **7. Fallo de red**          | Con la página cargada, activar *Offline* en **Network** y confirmar un borrado.               | La fila **no** se elimina, aparece alerta de error y los controles se desbloquean en `finally`.                                   |
| **8. Bloqueo de CDN**        | Bloquear `cdn.jsdelivr.net` en **Network** (*Block request URL*), recargar y pulsar *Borrar*. | No se envía `DELETE` al servidor y el estado/consola refleja que SweetAlert2 no está disponible.                                  |

---

## 5. Control de autoría y verificación en navegador (Entrega obligatoria)

Junto con la carpeta de tu proyecto resuelto, **rellena las respuestas de este apartado en este mismo archivo** (o en un `ENTREGABLE.md` adjunto) basándote en tus propias pruebas con DevTools:

1. **Inspección de red (`Network` → `Fetch/XHR`):**
   * Al confirmar el borrado del usuario con `id = 4`, ¿qué URL exacta, método HTTP y código de estado (`Status`) devuelve la API?
   * **Respuesta del alumno: La confirmación de la elimancion del usuario muestra en Network la llamada a <https://jsonplaceholder.typicode.com/users/4> con el metodo "DELETE" devolviendo un 200 como codigo afirmando que ha sido correcta la eliminacion.
  
2. **Depuración paso a paso (`Sources` / `Console`):**
   * Si colocas un punto de interrupción (*breakpoint*) dentro de `confirmarYBorrar(id)` justo en la línea `if (!aceptado) return;` y pulsas **Cancelar** en el modal:
     a) ¿Qué valor tiene la variable `aceptado`?  
         Al pulsar  "Cancelar" en la modal, aceptado en disnto de TRUE, se ejecuta el return.
     b) ¿Se ejecuta el bloque `finally` antes de salir de la función? ¿Qué ocurriría en la interfaz si no existiera ese `finally`?
         El finally dentro de un Try se ejecuta siempre a no ser que se cierre la app de golpe.
         Si no existiria en finally, ciertas cosas se quedarian con valor anterior y la app se quedaria bloqueada.

3. **Arquitectura y separación de responsabilidades:**
   * Supón que mañana migramos el backend de JSONPlaceholder a una API propia en PHP que devuelve `204 No Content` (cuerpo completamente vacío) al hacer `DELETE`. ¿Qué archivos de tu proyecto habría que modificar y por qué no fallaría tu servicio actual al recibir una respuesta sin JSON?
   * **Respuesta del alumno:**  Modificariamos el fichero de "Config" para la url y el services para cambiar la coletilla de la url.
   El error 204 no daria error debido a aque se comprueba el "respuesta.Ok".
   No fallaria  el servicioan json porque se comprueba antes que contenga datos.
