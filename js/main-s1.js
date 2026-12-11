// PUNTO DE ENTRADA (tabla.html). type="module" difiere la ejecución hasta analizar el HTML.
import { escucharAcciones } from "./views/usuariosView.js";
import { cargarUsuarios, confirmarYBorrar, prepararEdicion } from "./controllers/usuariosController.js";

// TODO: Registrar aquí una única vez la delegación de eventos de la tabla
// invocando `escucharAcciones(confirmarYBorrar, prepararEdicion)`.

document.getElementById("boton-recargar").addEventListener("click", cargarUsuarios);
cargarUsuarios(); // Una única carga inicial.
console.log("2. main-s1: la petición sigue en curso (normalmente)");
