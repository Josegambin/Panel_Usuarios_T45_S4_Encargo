// Laboratorio OPCIONAL para Console: importar con import(...) desde DevTools.
// No se ejecuta al abrir la página.
export function demostrarEstados(exito = true) {
  const promesa = new Promise(function (resolve, reject) {
    setTimeout(function () {
      if (exito) resolve("Operación completada");
      else reject(new Error("Fallo simulado"));
    }, 1500);
  });
  console.log("Pendiente: el resultado todavía no está disponible", promesa);
  return promesa.then(function (valor) { console.log("Cumplida:", valor); return valor; })
    .catch(function (error) { console.log("Rechazada:", error.message); });
}
export function demostrarEncadenado() {
  return Promise.resolve(5)
    .then(function (n) { console.log("Primer then:", n); return n * 2; })
    .then(function (n) { console.log("Segundo then:", n); return n + 1; })
    .then(function (n) { console.log("Resultado:", n); return n; });
}
