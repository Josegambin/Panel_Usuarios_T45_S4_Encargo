// Punto de entrada (promesas.html): misma vista, controlador concurrente.
import { escucharAcciones } from "./views/usuariosView.js";
import {
  confirmarYBorrar,
  prepararEdicion,
} from "./controllers/usuariosController.js";
import { cargarPanelCompleto } from "./controllers/promesasController.js";

// invocando `escucharAcciones(confirmarYBorrar, prepararEdicion)`.

escucharAcciones(confirmarYBorrar, prepararEdicion);

document
  .getElementById("boton-recargar")
  .addEventListener("click", cargarPanelCompleto);
cargarPanelCompleto();
console.log("2. main-s2: JavaScript continúa sin esperar a las dos respuestas");
