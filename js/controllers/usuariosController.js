// Controlador: coordina servicio y vista, sin realizar HTTP ni crear celdas.
import { confirmar, informar } from "../views/alertasView.js";
import {
  mostrarMensaje,
  mostrarUsuarios,
  mostrarEstado,
  bloquearRecarga,
  bloquearAcciones,
  quitarUsuario,
  obtenerUsuarioPorId,
} from "../views/usuariosView.js";
import { obtenerUsuarios, borrarUsuario } from "../services/usuariosService.js";

export async function cargarUsuarios() {
  mostrarMensaje("Cargando usuarios...");
  mostrarEstado("Petición en curso...");
  bloquearRecarga(true);
  console.log("1. Controlador: antes de pedir usuarios");
  try {
    const usuarios = await obtenerUsuarios();
    console.log("3. Controlador: usuarios recibidos", usuarios.length);
    mostrarUsuarios(usuarios);
    mostrarEstado("Usuarios cargados: " + usuarios.length);
  } catch (error) {
    console.error("Error al cargar usuarios:", error);
    mostrarMensaje("Error al cargar los usuarios.");
    mostrarEstado("La carga ha fallado. Revisad Console y Network.");
  } finally {
    bloquearRecarga(false);
  }
}

// Bandera de control para impedir múltiples operaciones de borrado simultáneas.
let borrando = false;

/**
 * Orquesta el flujo completo de confirmación y borrado de un usuario.
 * Es compartido tanto por `tabla.html` como por `promesas.html`.
 *
 * Flujo esperado:
 * 1. Si `borrando` es `true`, salir inmediatamente (evita doble disparo).
 * 2. Activar `borrando = true` y bloquear controles (`bloquearRecarga(true)`, `bloquearAcciones(true)`).
 * 3. Solicitar confirmación modal mediante `await confirmar(...)`.
 *    - Si el usuario cancela (`!aceptado`), salir limpiamente sin llamar a `borrarUsuario`
 *      ni mostrar alerta de error.
 * 4. Ejecutar `await borrarUsuario(id)` y, tras el éxito HTTP, llamar a `quitarUsuario(id)`.
 * 5. En el bloque `catch`, registrar el error por consola, actualizar `mostrarEstado(...)`
 *    y notificar al usuario mediante `await informar("Error", error.message, "error")`.
 * 6. En el bloque `finally`, restablecer `borrando = false` y desbloquear controles
 *    (`bloquearAcciones(false)`, `bloquearRecarga(false)`), incluso si hubo cancelación o error.
 * 7. Fuera del bloque HTTP anterior, mostrar la confirmación visual de éxito con `informar(...)`
 *    (de modo que un fallo en el modal de éxito no haga creer que falló el DELETE).
 *
 * @param {number} id - Identificador del usuario seleccionado en la tabla.
 * @returns {Promise<void>}
 */
export async function confirmarYBorrar(id) {
  if (borrando) {
    return;
  }

  borrando = true;
  bloquearRecarga(true);
  bloquearAcciones(true);

  let borradoCorrecto = false;

  const usuario = obtenerUsuarioPorId(id);
  const nombre = usuario?.username || "desconocido";

  try {
    const aceptado = await confirmar(
      "Confirmar borrado",
      `¿Deseas eliminar el usuario ${nombre}?`,
      "Eliminar",
    );

    if (!aceptado) {
      return;
    }

    mostrarEstado("Eliminando usuario...");
    await borrarUsuario(id, usuario);
    quitarUsuario(id);
    mostrarEstado(`Usuario ${nombre} eliminado correctamente.`);
    borradoCorrecto = true;
  } catch (error) {
    console.error("Error al borrar usuario:", error);
    mostrarEstado("Error al eliminar el usuario.");
    await informar(
      "Error",
      error?.message || "No se pudo eliminar el usuario.",
      "error",
    );
  } finally {
    borrando = false;
    bloquearAcciones(false);
    bloquearRecarga(false);
  }

  if (borradoCorrecto) {
    try {
      await informar(
        "Usuario eliminado",
        `El usuario ${nombre} se ha eliminado correctamente.`,
        "success",
      );
    } catch (error) {
      console.error("Error al mostrar el aviso de éxito:", error);
    }
  }
}

/**
 * Punto de extensión reservado para la edición de usuarios (Sesión 5).
 *
 * IMPORTANTE: No implementar ni habilitar el botón "Editar" en la vista hasta que
 * el docente dé el visto bueno al desarrollo completo de `confirmarYBorrar(id)`.
 *
 * @param {number} id - Identificador del usuario a editar.
 * @returns {void}
 */
export function prepararEdicion(id) {
  // Reservado para la Sesión 5 tras la revisión de DELETE.
}
