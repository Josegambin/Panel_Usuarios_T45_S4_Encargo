// Controlador conjunto: mantiene la política de todo o nada de sesión 2.
import { obtenerUsuarios } from "../services/usuariosService.js";
import { obtenerPublicaciones } from "../services/publicacionesService.js";
import { mostrarMensaje, mostrarUsuarios, mostrarEstado, bloquearRecarga } from "../views/usuariosView.js";
import { mostrarEstadoPublicaciones, mostrarPublicaciones, limpiarPublicaciones } from "../views/publicacionesView.js";

export async function cargarPanelCompleto() {
  mostrarMensaje("Cargando usuarios y publicaciones...");
  mostrarEstado("Esperando las dos peticiones...");
  mostrarEstadoPublicaciones("Cargando publicaciones...");
  limpiarPublicaciones();
  bloquearRecarga(true);
  console.log("1. Inicio: lanzamos dos peticiones");
  try {
    // Invocamos los dos servicios antes de suspender esta función.
    // Promise.all conserva el orden de entrada, no el de llegada.
    const [usuarios, publicaciones] = await Promise.all([
      obtenerUsuarios(),
      obtenerPublicaciones()
    ]);
    // Solo llegamos aquí si ambos servicios entregan arrays válidos.
    console.log("3. Las dos listas están disponibles", usuarios.length, publicaciones.length);
    mostrarUsuarios(usuarios);
    mostrarPublicaciones(publicaciones);
    mostrarEstado("Usuarios cargados: " + usuarios.length);
    mostrarEstadoPublicaciones("Publicaciones cargadas: " + publicaciones.length);
  } catch (error) {
    // Un rechazo basta para entrar aquí; no cancela la otra petición.
    console.error("Falló la carga conjunta:", error);
    mostrarMensaje("Error al cargar el panel.");
    limpiarPublicaciones();
    mostrarEstado("No se pudo completar la carga conjunta.");
    mostrarEstadoPublicaciones("No se pudieron cargar las publicaciones.");
  } finally {
    bloquearRecarga(false);
  }
}
