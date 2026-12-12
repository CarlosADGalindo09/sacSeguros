// REN-07: GENERA src/lib/iconos/iconos-sac.json CON SOLO LOS ICONOS QUE USA LA WEB.
// ASI EL NAVEGADOR YA NO LOS PIDE A api.iconify.design EN CADA VISITA.
//
// USO (DESDE frontend/):  node scripts/generar-iconos.mjs
// VOLVER A CORRERLO AL AGREGAR UN ICONO NUEVO. LA PRUEBA `node scripts/generar-iconos.mjs --revisar` FALLA SI FALTA ALGUNO.
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const carpetaSrc = join(raiz, "src");
const destino = join(carpetaSrc, "lib", "iconos", "iconos-sac.json");

// COLECCIONES DE ICONIFY QUE USA EL PROYECTO (md:, hover:, lg:... SON CLASES DE TAILWIND, NO ICONOS)
const COLECCIONES = ["solar", "ic", "mdi", "tabler", "ph", "fluent", "material-symbols"];
const patron = new RegExp(`["'\`](${COLECCIONES.join("|")}):([a-z0-9]+(?:-[a-z0-9]+)*)["'\`]`, "g");

const archivos = (carpeta) =>
  readdirSync(carpeta).flatMap((nombre) => {
    const ruta = join(carpeta, nombre);
    if (statSync(ruta).isDirectory()) return archivos(ruta);
    return /\.(tsx?|jsx?)$/.test(nombre) ? [ruta] : [];
  });

const usados = new Map();
for (const archivo of archivos(carpetaSrc)) {
  for (const [, prefijo, nombre] of readFileSync(archivo, "utf8").matchAll(patron)) {
    if (!usados.has(prefijo)) usados.set(prefijo, new Set());
    usados.get(prefijo).add(nombre);
  }
}

if (process.argv.includes("--revisar")) {
  const guardados = JSON.parse(readFileSync(destino, "utf8"));
  const faltantes = [...usados].flatMap(([prefijo, nombres]) => {
    const coleccion = guardados.find((c) => c.prefix === prefijo);
    return [...nombres].filter((n) => !coleccion?.icons[n] && !coleccion?.aliases?.[n]).map((n) => `${prefijo}:${n}`);
  });
  if (faltantes.length) {
    console.error(`Faltan iconos en iconos-sac.json (correr node scripts/generar-iconos.mjs): ${faltantes.join(", ")}`);
    process.exit(1);
  }
  console.log("iconos-sac.json tiene todos los iconos usados");
  process.exit(0);
}

const colecciones = [];
for (const [prefijo, nombres] of [...usados].sort()) {
  const lista = [...nombres].sort();
  const respuesta = await fetch(`https://api.iconify.design/${prefijo}.json?icons=${lista.join(",")}`);
  if (!respuesta.ok) throw new Error(`Iconify respondió ${respuesta.status} para ${prefijo}`);
  const datos = await respuesta.json();
  if (datos.not_found?.length) console.warn(`No existen en ${prefijo}: ${datos.not_found.join(", ")}`);
  delete datos.not_found;
  delete datos.lastModified;
  colecciones.push(datos);
}

writeFileSync(destino, JSON.stringify(colecciones));
console.log(`iconos-sac.json: ${colecciones.reduce((t, c) => t + Object.keys(c.icons).length, 0)} iconos de ${colecciones.length} colecciones`);
