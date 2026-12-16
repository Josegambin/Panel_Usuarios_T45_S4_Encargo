// Servicio HTTP común: no conoce el DOM ni SweetAlert2.

/**
 * Realiza una petición HTTP genérica mediante Fetch API y valida que el estado
 * de respuesta sea satisfactorio (códigos 200-299).
 *
 * No interpreta ni parsea el cuerpo de la respuesta (`.json()`), ya que
 * operaciones como DELETE pueden devolver respuestas vacías (204 No Content).
 *
 * @param {string} url - URL absoluta del recurso a solicitar.
 * @param {RequestInit} [opciones={}] - Opciones de configuración para `fetch` (method, headers, body, etc.).
 * @returns {Promise<Response>} Promesa resuelta con el objeto `Response` si `respuesta.ok` es `true`.
 * @throws {Error} Si falla la red o si `respuesta.ok` es `false` (ej. HTTP 404 o 500).
 */
export async function solicitar(url, opciones = {}) {
  const { usuario, ...fetchOpciones } = opciones;

  console.log(opciones);
  const urlStr = String(url);
  const urlBase = urlStr.includes("/")
    ? urlStr.substring(0, urlStr.lastIndexOf("/") + 1)
    : `${urlStr}/`;

  console.log(
    "Servicio:",
    fetchOpciones.method ?? "GET",
    `${urlBase}${usuario?.username || ""}`,
  );

  const respuesta = await fetch(url, opciones);
  console.log(
    "Servicio:",
    fetchOpciones.method ?? "GET",
    `${urlBase}${usuario?.username || ""}`,
  );

  if (!respuesta.ok) {
    throw new Error("HTTP " + respuesta.status + " en " + url);
  }
  return respuesta;
}

/**
 * Obtiene un recurso JSON mediante GET y verifica que la respuesta sea un array.
 * Conserva el contrato Promise<Array> utilizado por las consultas de listados.
 *
 * @param {string} url - Endpoint que devuelve un listado en formato JSON.
 * @returns {Promise<Array<unknown>>} Listado de elementos validado.
 * @throws {Error} Si falla la petición HTTP o el cuerpo no es un array.
 */
export async function obtenerJson1(url) {
  console.log("Servicio: iniciamos GET", url);
  // Nota: una vez implementada `solicitar(url)`, puedes refactorizar estas líneas
  // para reutilizar `const respuesta = await solicitar(url);`.
  const respuesta = await fetch(url);
  console.log("Servicio: HTTP", respuesta.status, url);
  if (!respuesta.ok) {
    throw new Error("HTTP " + respuesta.status + " en " + url);
  }
  const datos = await respuesta.json();
  if (!Array.isArray(datos)) {
    throw new Error("La API no devolvió un array: " + url);
  }
  return datos;
}

export async function obtenerJson(url) {
  console.log("Servicio: iniciamos GET", url);
  const respuesta = await solicitar(url);
  const datos = await respuesta.json();
  if (!Array.isArray(datos)) {
    throw new Error("La API no devolvió un array: " + url);
  }
  return datos;
}
