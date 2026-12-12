//SE EJECUTA ANTES DE IMPORTAR LA APLICACION (setupFiles DE JEST).
//CANDADOS: LAS PRUEBAS SOLO CORREN CONTRA UNA BD LOCAL EXCLUSIVA (NOMBRE TERMINADO EN _pruebas) Y NUNCA LLAMAN
//A SAFELINK, SICOFI NI AL CORREO REALES. ConfigModule NO SOBREESCRIBE LAS VARIABLES QUE YA EXISTEN, POR ESO SE FIJAN AQUI.
import { readFileSync } from 'fs';
import { join } from 'path';
import { parse } from 'dotenv';

const HOSTS_LOCALES = ['localhost', '127.0.0.1', '::1'];

//DEL .env SOLO SE TOMA LA CONEXION A LA BD
const leerEnv = (): Record<string, string> => {
  try {
    return parse(readFileSync(join(__dirname, '..', '..', '.env')));
  } catch {
    return {};
  }
};

export const configurarEntorno = () => {
  const archivo = leerEnv();
  const env = process.env;

  env.HOST = env.HOST_PRUEBAS ?? archivo.HOST ?? 'localhost';
  env.USERNAME_DB = env.USERNAME_DB_PRUEBAS ?? archivo.USERNAME_DB ?? 'root';
  env.PASSWORD_DB = env.PASSWORD_DB_PRUEBAS ?? archivo.PASSWORD_DB ?? '';
  env.DATABASE = env.DATABASE_PRUEBAS ?? 'sac_pruebas';

  if (!/^[A-Za-z0-9_]+_pruebas$/.test(env.DATABASE)) {
    throw new Error(
      `Las pruebas se detuvieron: la base "${env.DATABASE}" no termina en _pruebas`,
    );
  }

  if (!HOSTS_LOCALES.includes(env.HOST)) {
    throw new Error(
      'Las pruebas se detuvieron: solo se pueden ejecutar contra una base de datos local',
    );
  }

  //VARIABLES FICTICIAS: CUALQUIER LLAMADA QUE NO ESTE SIMULADA FALLA EN EL PROPIO EQUIPO
  for (const nombre of Object.keys(archivo)) {
    if (
      ![
        'HOST',
        'USERNAME_DB',
        'PASSWORD_DB',
        'DATABASE',
        'CHROME_PATH',
      ].includes(nombre)
    ) {
      env[nombre] = 'valor-de-prueba';
    }
  }

  //INF-05: LAS OBLIGATORIAS QUE NO TRAIGA EL .env LOCAL (POR EJEMPLO EN LA VERIFICACION AUTOMATICA) SE LLENAN CON FICTICIAS
  for (const nombre of [
    'API_KEY_SAFELINK',
    'API_KEY_PRUEBAS_SAFELINK',
    'EMAIL_SAFELINK',
    'PASSWORD_SAFELINK',
    'ID_CLIENTE_SAFELINK',
    'ID_RAZON_SOCIAL_SAFELINK',
    'ID_MY_SAFELINK',
    'CORREO_SICOFI',
    'PASSWORD_SICOFI',
  ]) {
    env[nombre] ??= 'valor-de-prueba';
  }
  env.HOST_BACKEND_IMG_EMAIL = 'http://localhost:4000';
  env.SECRET_JWT = 'secreto-solo-para-pruebas';
  env.NODE_ENV = 'test';
  env.HASH_SALT = '4';
  env.EMAIL_PERSONAL_SAC = 'personal@ejemplo.com';
  env.RESEND_API_KEY = 're_prueba';
  env.HOST_FRONTEND = 'http://localhost:3000';
  env.HOST_BACKEND = 'http://localhost:4000';
  env.URL_API_SAFELINK = 'http://127.0.0.1:1/safelink';
  env.URL_LOGIN_API_SAFELINK = 'http://127.0.0.1:1/safelink/login';
  env.URL_SICOFI = 'http://127.0.0.1:1/sicofi';
};

configurarEntorno();

//SEGUNDO CANDADO: SE BLOQUEA CUALQUIER CONEXION QUE NO SEA LOCAL (EL CORREO SALE CON fetch)
const fetchReal = globalThis.fetch;
globalThis.fetch = ((entrada: any, opciones?: any) => {
  const url = new URL(
    typeof entrada === 'string' ? entrada : (entrada.url ?? String(entrada)),
  );
  if (!HOSTS_LOCALES.includes(url.hostname)) {
    return Promise.reject(
      new Error(`Conexión externa bloqueada en las pruebas: ${url.hostname}`),
    );
  }
  return fetchReal(entrada, opciones);
}) as typeof fetch;
