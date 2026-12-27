// Ejecuta las pruebas existentes sin sobrescribir las capturas guardadas.
const fs = require("node:fs");
const Module = require("node:module");
const path = require("node:path");
const pruebas = ["navegador.js", "galeria-navegador.js", "calendario-navegador.js"];
const nombre = process.argv[2];
if (!pruebas.includes(nombre)) throw new Error("Indica una prueba de navegador válida.");
const escribir = fs.writeFileSync;
fs.writeFileSync = function (archivo, ...args) {
  if (typeof archivo === "string" && archivo.endsWith(".png")) return;
  return escribir.call(this, archivo, ...args);
};
const archivo = path.join(__dirname, nombre);
const prueba = new Module(archivo, module);
prueba.filename = archivo;
prueba.paths = Module._nodeModulePaths(__dirname);
prueba._compile(fs.readFileSync(archivo, "utf8"), archivo);
