// Vista de publicaciones: muestra solo títulos, sin mezclar HTML con servicio.
export function mostrarEstadoPublicaciones(texto) {
  document.getElementById("estado-posts").textContent = texto;
}
export function mostrarPublicaciones(publicaciones) {
  const lista = document.getElementById("lista-posts");
  lista.replaceChildren();
  publicaciones.forEach(function (publicacion) {
    const elemento = document.createElement("li");
    elemento.textContent = publicacion.title ?? "Sin título";
    lista.appendChild(elemento);
  });
}

// La vista es la única responsable de vaciar la lista del DOM.
export function limpiarPublicaciones() {
  document.getElementById("lista-posts").replaceChildren();
}
