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
  fila.dataset.usuario = JSON.stringify(usuario);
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
    boton.className =
      texto === "Editar"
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
  const cuerpo = document.getElementById("cuerpo-tabla");
  if (!cuerpo) return;

  cuerpo.addEventListener("click", function (evento) {
    const boton = evento.target.closest("button.btn-borrar, button.btn-editar");
    if (!boton || !cuerpo.contains(boton) || boton.disabled) {
      return;
    }

    const id = Number(boton.dataset.id);
    if (!Number.isSafeInteger(id) || id <= 0) {
      return;
    }

    if (
      boton.classList.contains("btn-borrar") &&
      typeof alBorrar === "function"
    ) {
      alBorrar(id);
    } else if (
      boton.classList.contains("btn-editar") &&
      typeof alEditar === "function"
    ) {
      alEditar(id);
    }
  });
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
  const cuerpo = document.getElementById("cuerpo-tabla");
  if (!cuerpo) return;

  const botonesBorrar = cuerpo.querySelectorAll("button.btn-borrar");
  botonesBorrar.forEach(function (boton) {
    boton.disabled = Boolean(bloqueado);
  });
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
  const cuerpo = document.getElementById("cuerpo-tabla");
  if (!cuerpo) return;

  /* Eliminar caracteres especiales de CSS en el valor de id 
   (como comillas, espacios, dos puntos, barras o símbolos)
   para que el selector no rompa la sintaxis CSS ni provoque errores o inyecciones de selectores*/

  const fila = cuerpo.querySelector(`tr[data-id="${CSS.escape(String(id))}"]`);
  if (fila) {
    fila.remove();
  }

  const restantes = cuerpo.querySelectorAll("tr[data-id]").length;
  if (restantes === 0) {
    mostrarMensaje("No hay usuarios disponibles.");
    mostrarEstado("Usuarios cargados: 0");
    return;
  }

  mostrarEstado(`Usuarios cargados: ${restantes}`);
}

export function obtenerUsuarioPorId(id) {
  const fila = document.querySelector(
    `#cuerpo-tabla tr[data-id="${String(id)}"]`,
  );

  if (!fila?.dataset.usuario) return null;

  try {
    return JSON.parse(fila.dataset.usuario);
  } catch {
    throw new Error(`No se pudo parsear el usuario con id ${id} desde el DOM.`);
  }
}
