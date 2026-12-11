// SERVICIO DE PUBLICACIONES: solo sabe solicitar /posts.
// La separación evita que usuariosService tenga dos motivos para cambiar.
import { URL_PUBLICACIONES } from "../config/api.js";
import { obtenerJson } from "./apiService.js";

export function obtenerPublicaciones() {
  return obtenerJson(URL_PUBLICACIONES);
}
