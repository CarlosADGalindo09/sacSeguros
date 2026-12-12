import { readdirSync, readFileSync, statSync } from 'fs';
import { join, relative } from 'path';

/**
 * SEG-21: LOS VALORES DE ENTRADA VAN COMO PARAMETROS (?) Y NUNCA DENTRO DEL TEXTO SQL.
 * SOLO SE PERMITEN EN EL TEXTO: CONSTANTES EN MAYUSCULAS (LISTAS DE COLUMNAS, FROM) Y LOS FRAGMENTOS QUE ARMA EL CODIGO
 * CON SUS PROPIOS PARAMETROS (CONDICIONES, PAGINACION).
 */
const PERMITIDOS = [
  /^[A-Z_]+$/,
  /^definicion\.\w+$/,
  /^(conteo|where|agrupar)$/,
  /^tipos\.map\(.*\)\.join\(.*\)$/,
  /^condiciones\.join\(.*\)$/,
  /^soloPropios \? .* : ''$/,
  /^ambito \? .* : ''$/,
];

const archivosTs = (carpeta: string): string[] =>
  readdirSync(carpeta).flatMap((nombre) => {
    const ruta = join(carpeta, nombre);
    if (statSync(ruta).isDirectory()) return archivosTs(ruta);
    return ruta.endsWith('.ts') && !ruta.endsWith('.spec.ts') ? [ruta] : [];
  });

describe('SEG-21: consultas SQL sin valores interpolados', () => {
  it('ninguna consulta mete valores en el texto SQL', () => {
    const raiz = join(__dirname, '..');
    const encontrados: string[] = [];

    for (const archivo of archivosTs(raiz)) {
      const texto = readFileSync(archivo, 'utf8');
      for (const consulta of texto.matchAll(
        /\.query\(\s*`((?:[^`\\]|\\.)*)`/g,
      )) {
        for (const [, expresion] of consulta[1].matchAll(/\$\{([^}]*)\}/g)) {
          if (
            !PERMITIDOS.some((permitido) => permitido.test(expresion.trim()))
          ) {
            const linea = texto.slice(0, consulta.index).split('\n').length;
            encontrados.push(
              `${relative(raiz, archivo)}:${linea} \${${expresion}}`,
            );
          }
        }
      }
    }

    expect(encontrados).toEqual([]);
  });
});
