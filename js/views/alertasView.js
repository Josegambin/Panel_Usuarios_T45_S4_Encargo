// Adaptador de presentación: centraliza la dependencia externa de SweetAlert2.
// Ningún otro módulo del proyecto debe invocar `Swal` directamente.

/**
 * Recupera la instancia global de SweetAlert2 verificando que la biblioteca
 * se haya cargado correctamente desde el CDN antes de intentar usarla.
 *
 * @returns {typeof Swal} Referencia al objeto `globalThis.Swal`.
 * @throws {Error} Si `globalThis.Swal?.fire` no es una función (ej. CDN bloqueado o sin red).
 */
function obtenerSwal() {
  // TODO: Verificar `typeof globalThis.Swal?.fire === "function"` y devolver `globalThis.Swal`.
  if (typeof globalThis.Swal?.fire !== "function") {
    throw new Error("SweetAlert2 no está disponible");
  }
  return globalThis.Swal;
}

/**
 * Muestra un diálogo modal de confirmación y devuelve la decisión del usuario.
 *
 * Configuración requerida:
 * - Icono `"warning"`, botón de cancelación visible (`showCancelButton: true`),
 *   texto de cancelación `"Cancelar"` y foco inicial en cancelar (`focusCancel: true`).
 * - Usar la propiedad `text` (nunca `html`) para evitar inyección de código.
 *
 * @param {string} titulo - Título principal del cuadro de diálogo.
 * @param {string} texto - Mensaje descriptivo de la acción a confirmar.
 * @param {string} [accion="Aceptar"] - Texto del botón de confirmación.
 * @returns {Promise<boolean>} `true` solo si el usuario confirmó expresamente; `false` si canceló o cerró el modal.
 * @throws {Error} Si SweetAlert2 no está disponible.
 */
export async function confirmar(titulo, texto, accion = "Aceptar") {
  // TODO: Invocar `obtenerSwal().fire(...)` y devolver el booleano `resultado.isConfirmed`.
  const resultado = await obtenerSwal().fire({
    title: titulo, text: texto, icon: "warning", showCancelButton: true,
    confirmButtonText: accion, cancelButtonText: "Cancelar", focusCancel: true
  });
  return resultado.isConfirmed;
}

/**
 * Muestra un diálogo modal informativo (éxito, error, aviso o información).
 * Debe usar `text` (nunca `html`) para representar el mensaje de forma segura.
 *
 * @param {string} titulo - Encabezado del aviso.
 * @param {string} texto - Cuerpo del mensaje en texto plano.
 * @param {"success" | "error" | "warning" | "info" | "question"} [icono="info"] - Tipo de icono visual.
 * @returns {Promise<unknown>} Promesa que se resuelve cuando el usuario cierra el diálogo.
 * @throws {Error} Si SweetAlert2 no está disponible.
 */
export function informar(titulo, texto, icono = "info") {
  // TODO: Devolver la promesa generada por `obtenerSwal().fire({ title: titulo, text: texto, icon: icono })`.
  return obtenerSwal().fire({ title: titulo, text: texto, icon: icono });
}
