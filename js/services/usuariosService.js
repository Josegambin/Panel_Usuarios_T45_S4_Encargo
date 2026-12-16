// SERVICIO DE USUARIOS: conoce el recurso /users, pero no conoce el DOM.
import { URL_USUARIOS } from "../config/api.js";
import { obtenerJson, solicitar } from "./apiService.js";

/**
 * Obtiene el listado completo de usuarios desde la API.
 *
 * @returns {Promise<Array<object>>} Promesa con el array de usuarios.
 */
export function obtenerUsuarios() {
  return obtenerJson(URL_USUARIOS);
}

/**
 * Solicita al servidor el borrado de un usuario concreto mediante HTTP DELETE.
 *
 * Reglas de contrato:
 * - Debe validar previamente que `id` sea un entero positivo seguro (`Number.isSafeInteger(id) && id > 0`).
 * - Debe delegar la petición HTTP en `solicitar()` usando el método `"DELETE"`.
 * - No debe manipular el DOM ni mostrar alertas visuales.
 *
 * @param {number} id - Identificador único del usuario a eliminar.
 * @returns {Promise<void>} Promesa que se cumple si el servidor responde con estado 2xx.
 * @throws {Error} Si el identificador no es válido o si la petición HTTP falla.
 */
export async function borrarUsuario(id, nombre) {
  if (!Number.isSafeInteger(id) || id <= 0) {
    throw new Error("ID de usuario no válido");
  }
  return solicitar(`${URL_USUARIOS}/${id}`, {
    method: "DELETE",
    nombreUsuario: nombre,
  });
}
