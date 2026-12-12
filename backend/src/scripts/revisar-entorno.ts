/**
 * INF-05: REVISA EL .env SIN ARRANCAR EL BACKEND. CONVIENE CORRERLO EN EL SERVIDOR ANTES DE PUBLICAR: SI FALTA UNA VARIABLE
 * OBLIGATORIA, EL BACKEND NUEVO NO ARRANCARIA. SOLO MUESTRA NOMBRES DE VARIABLES, NUNCA SUS VALORES.
 *
 * USO:
 *   LOCAL:     npm run entorno:revisar
 *   SERVIDOR:  node dist/scripts/revisar-entorno.js   (DESPUES DE npm run build)
 */
import { config } from 'dotenv';
import { avisosDeEntorno, erroresDeEntorno } from '../config/validar-entorno';

config();

const errores = erroresDeEntorno(process.env);
const avisos = avisosDeEntorno(process.env);

errores.forEach((error) => console.log(`ERROR: ${error}`));
avisos.forEach((aviso) => console.log(`AVISO: ${aviso}`));

if (errores.length === 0) {
  console.log(
    'El .env tiene todas las variables obligatorias con un formato válido.',
  );
}

process.exit(errores.length > 0 ? 1 : 0);
