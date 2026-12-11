// CAPA VISTA: responsabilidad única = crear y actualizar elementos del DOM.
// No utiliza fetch, no sabe qué servidor responde.

function crearCelda(fila, contenido) {
  const celda = document.createElement("td");
  celda.textContent = contenido ?? ""; // Datos externos como TEXTO, nunca HTML.
  fila.appendChild(celda);
}

export function pintarFilaUsuario(usuario) {
  const fila = document.createElement("tr");
  fila.dataset.id = String(usuario.id); // Identificador del recurso, no posición.
  crearCelda(fila, usuario.name);
  crearCelda(fila, usuario.username);
  crearCelda(fila, usuario.email);
  crearCelda(fila, usuario.phone);
  crearCelda(fila, usuario.address?.city ?? "Sin ciudad");

  const acciones = document.createElement("td");
  acciones.className = "celda-acciones";
  ["Editar", "Borrar"].forEach(function (texto) {
    const boton = document.createElement("button");
    boton.type = "button";
    boton.className = texto === "Editar"
      ? "boton boton-secundario boton-pequeno btn-editar"
      : "boton boton-peligro boton-pequeno btn-borrar";
    boton.textContent = texto;
    boton.dataset.id = String(usuario.id);
    // Editar permanece deshabilitado hasta recibir el visto bueno de la funcionalidad DELETE.
    boton.disabled = texto === "Editar";
    acciones.appendChild(boton);
  });
  fila.appendChild(acciones); // Sexta celda.
  return fila;
}

export function mostrarMensaje(mensaje) {
  const cuerpo = document.getElementById("cuerpo-tabla");
  cuerpo.replaceChildren();
  const fila = document.createElement("tr");
  const celda = document.createElement("td");
  celda.colSpan = 6;
  celda.textContent = mensaje;
  fila.appendChild(celda);
  cuerpo.appendChild(fila);
}

export function mostrarUsuarios(usuarios) {
  if (usuarios.length === 0) {
    mostrarMensaje("No hay usuarios disponibles.");
    return;
  }
  const cuerpo = document.getElementById("cuerpo-tabla");
  cuerpo.replaceChildren();
  usuarios.forEach(function (usuario) {
    cuerpo.appendChild(pintarFilaUsuario(usuario));
  });
}

export function mostrarEstado(texto) {
  document.getElementById("estado-carga").textContent = texto;
}

export function bloquearRecarga(bloqueado) {
  document.getElementById("boton-recargar").disabled = bloqueado;
}

/**
 * Registra un único listener delegado en `#cuerpo-tabla` (`<tbody>`) para capturar
 * los clics sobre los botones de acción de las filas (`button.btn-borrar` y `button.btn-editar`).
 *
 * Requisitos técnicos:
 * - Debe usar `evento.target.closest("button.btn-borrar, button.btn-editar")` para soportar
 *   clics en posibles nodos hijos del botón.
 * - Debe ignorar clics si `!boton`, si `!cuerpo.contains(boton)` o si `boton.disabled` es `true`.
 * - Debe convertir `boton.dataset.id` a número y validar `Number.isSafeInteger(id) && id > 0`.
 * - Entrega únicamente el `id` numérico al callback correspondiente (`alBorrar(id)` o `alEditar(id)`),
 *   nunca referencias a elementos del DOM.
 *
 * @param {(id: number) => void} alBorrar - Callback del controlador para solicitar el borrado.
 * @param {(id: number) => void} [alEditar] - Callback reservado para la edición (Sesión 5).
 * @returns {void}
 */
export function escucharAcciones(alBorrar, alEditar) {
  // TODO: Implementar la delegación de eventos sobre `#cuerpo-tabla`.
}

/**
 * Habilita o deshabilita los botones de borrado (`button.btn-borrar`) de la tabla
 * mientras existe una operación de eliminación en curso.
 *
 * Nota de alcance: los botones `button.btn-editar` deben permanecer deshabilitados
 * (`disabled = true`) hasta que el docente valide la implementación de DELETE.
 *
 * @param {boolean} bloqueado - `true` para deshabilitar los botones de borrado; `false` para habilitarlos.
 * @returns {void}
 */
export function bloquearAcciones(bloqueado) {
  // TODO: Actualizar la propiedad `.disabled` de todos los `button.btn-borrar` en `#cuerpo-tabla`.
}

/**
 * Elimina del DOM exclusivamente la fila `<tr>` correspondiente al usuario borrado
 * sin necesidad de volver a solicitar toda la lista al servidor.
 *
 * Requisitos técnicos:
 * - Localizar y eliminar `tr[data-id="${id}"]` dentro de `#cuerpo-tabla`.
 * - Contar las filas reales restantes (`tr[data-id]`).
 * - Si el total es `0`, mostrar `"No hay usuarios disponibles."` mediante `mostrarMensaje()`.
 * - Actualizar el texto de estado mediante `mostrarEstado()` reflejando los usuarios visibles.
 *
 * @param {number} id - Identificador del usuario eliminado.
 * @returns {void}
 */
export function quitarUsuario(id) {
  // TODO: Eliminar la fila afectada, comprobar si la tabla quedó vacía y actualizar el contador de estado.
}
