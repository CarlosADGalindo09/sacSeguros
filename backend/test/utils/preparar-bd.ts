//CREA DESDE CERO LA BASE DE DATOS DE PRUEBAS (globalSetup DE JEST). EL NOMBRE SE VALIDA EN entorno-pruebas
import { createConnection } from 'mysql2/promise';
import { configurarEntorno } from './entorno-pruebas';

export default async () => {
  configurarEntorno();
  const base = process.env.DATABASE as string;

  const conexion = await createConnection({
    host: process.env.HOST,
    port: 3306,
    user: process.env.USERNAME_DB,
    password: process.env.PASSWORD_DB,
  });

  try {
    await conexion.query(`DROP DATABASE IF EXISTS \`${base}\``);
    await conexion.query(`CREATE DATABASE \`${base}\` CHARACTER SET utf8mb4`);
  } finally {
    await conexion.end();
  }
};
