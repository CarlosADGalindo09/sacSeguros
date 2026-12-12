// REN-07: los iconos se sirven desde el propio bundle en lugar de pedirlos
// a api.iconify.design en cada carga. La colección se genera con
// `node scripts/generar-iconos.mjs` y se revisa con `--revisar`.
// Un icono que no esté en iconos-sac.json no se dibuja: al agregar uno nuevo
// hay que volver a generar la colección.
import { addCollection, Icon, type IconifyJSON } from "@iconify/react/dist/offline";
import colecciones from "./iconos-sac.json";

for (const coleccion of colecciones as unknown as IconifyJSON[]) {
  addCollection(coleccion);
}

export { Icon };
