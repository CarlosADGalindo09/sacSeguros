/**
 * BD-08 Y BD-13: MUESTRA EL SQL QUE synchronize EJECUTARIA AL ARRANCAR EL BACKEND CONTRA LA BASE DEL .env, SIN EJECUTARLO.
 * SOLO LEE (information_schema): NO CREA, NO MODIFICA Y NO BORRA NADA. SIRVE PARA:
 *  - REVISAR ANTES DE PUBLICAR QUE CAMBIOS SUFRIRA LA BASE DE PRODUCCION (Y SI ALGUNO BORRA DATOS);
 *  - COMPARAR CUALQUIER BASE CONTRA LAS ENTIDADES DEL CODIGO (BD-13).
 *
 * USO:
 *   LOCAL:     npm run esquema:revisar [-- --archivo cambios.sql]
 *   SERVIDOR:  node dist/scripts/revisar-esquema.js [--archivo cambios.sql]   (DESPUES DE npm run build)
 *
 * NO MUESTRA CONTRASEÑAS NI EL CONTENIDO DEL .env.
 */
import 'reflect-metadata';
import { config } from 'dotenv';
import { writeFileSync } from 'fs';
import { join } from 'path';
import { DataSource } from 'typeorm';
import { tipoBaseDatos } from '../config/esquema';

config();

//SENTENCIAS QUE PIERDEN DATOS O QUITAN ESTRUCTURA: SE MARCAN PARA REVISARLAS CON CUIDADO
const PELIGROSAS =
  /\bDROP\s+(COLUMN|TABLE|INDEX|FOREIGN KEY|PRIMARY KEY)\b|\bDROP\s+`/i;

const argumento = (nombre: string) => {
  const i = process.argv.indexOf(nombre);
  return i >= 0 ? process.argv[i + 1] : undefined;
};

const main = async () => {
  const fuente = new DataSource({
    type: tipoBaseDatos(),
    host: process.env.HOST,
    port: Number(process.env.PUERTO_DB) || 3306,
    username: process.env.USERNAME_DB,
    password: process.env.PASSWORD_DB,
    database: process.env.DATABASE,
    entities: [join(__dirname, '..', '**', '*.entity.{ts,js}')],
    synchronize: false,
    logging: false,
  });

  await fuente.initialize();
  try {
    const sql = await fuente.driver.createSchemaBuilder().log();
    const cambios = sql.upQueries.map((q) => q.query.trim());

    const tablasEntidades = new Set(
      fuente.entityMetadatas.map((e) => e.tableName.toLowerCase()),
    );
    const tablasBase: { nombre: string }[] = await fuente.query(
      `SELECT TABLE_NAME AS nombre FROM information_schema.TABLES WHERE TABLE_SCHEMA = DATABASE() AND TABLE_TYPE = 'BASE TABLE'`,
    );
    const sinEntidad = tablasBase
      .map((t) => t.nombre)
      .filter(
        (t) =>
          !tablasEntidades.has(t.toLowerCase()) && t !== 'typeorm_metadata',
      );

    console.log(
      `Base revisada: ${process.env.DATABASE} (${fuente.entityMetadatas.length} entidades en el código, ${tablasBase.length} tablas en la base)\n`,
    );

    if (cambios.length === 0) {
      console.log(
        'Sin diferencias: al arrancar, synchronize no modificaría esta base.',
      );
    } else {
      const peligrosas = cambios.filter((c) => PELIGROSAS.test(c));
      console.log(
        `Al arrancar con synchronize activo se ejecutarían ${cambios.length} sentencias:\n`,
      );
      cambios.forEach((c, i) =>
        console.log(
          `${String(i + 1).padStart(3)}. ${PELIGROSAS.test(c) ? '[BORRA] ' : ''}${c};`,
        ),
      );
      if (peligrosas.length > 0) {
        console.log(
          `\nATENCIÓN: ${peligrosas.length} sentencias marcadas [BORRA] eliminan columnas, tablas o índices.`,
        );
        console.log(
          'Un cambio de tipo o de longitud se aplica borrando la columna y creándola de nuevo: SE PIERDEN SUS DATOS.',
        );
        console.log(
          'No publiques con synchronize activo; aplica a mano un ALTER TABLE ... MODIFY revisado, después del respaldo.',
        );
      }
    }

    if (sinEntidad.length > 0) {
      console.log(
        `\nTablas de la base sin entidad en el código (synchronize no las toca): ${sinEntidad.join(', ')}`,
      );
    }

    const archivo = argumento('--archivo');
    if (archivo && cambios.length > 0) {
      writeFileSync(
        archivo,
        `-- SQL QUE synchronize EJECUTARIA EN ${process.env.DATABASE}. REVISAR ANTES DE APLICAR.\n${cambios.map((c) => `${c};`).join('\n')}\n`,
      );
      console.log(`\nSQL guardado en ${archivo}`);
    }
  } finally {
    await fuente.destroy();
  }
};

main().catch((error) => {
  console.error(`No se pudo revisar el esquema: ${(error as Error).message}`);
  process.exit(1);
});
