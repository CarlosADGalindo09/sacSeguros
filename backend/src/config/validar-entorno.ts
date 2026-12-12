/**
 * INF-05: REVISA EL .env AL ARRANCAR. ANTES UNA VARIABLE FALTANTE SE DESCUBRIA HASTA QUE ALGUIEN TIMBRABA O CERTIFICABA.
 * SI FALTA UNA OBLIGATORIA O UN VALOR NO TIENE EL FORMATO ESPERADO, EL BACKEND NO ARRANCA Y EL MENSAJE DICE CUAL ES.
 * LOS MENSAJES SOLO NOMBRAN LAS VARIABLES: NUNCA MUESTRAN SU VALOR.
 * TAMBIEN SE USA DESDE scripts/revisar-entorno.ts PARA REVISAR EL .env DEL SERVIDOR ANTES DE PUBLICAR.
 */

type Entorno = Record<string, string | undefined>;

//SIN ESTAS EL SISTEMA NO FUNCIONA O FALLA UNA OPERACION PRINCIPAL (SESION, BD, CORREO, SAFELINK O SICOFI)
export const VARIABLES_OBLIGATORIAS = [
  'HOST',
  'USERNAME_DB',
  'DATABASE',
  'SECRET_JWT',
  'HOST_FRONTEND',
  'HOST_BACKEND_IMG_EMAIL',
  'RESEND_API_KEY',
  'EMAIL_PERSONAL_SAC',
  'URL_LOGIN_API_SAFELINK',
  'URL_API_SAFELINK',
  'API_KEY_SAFELINK',
  'API_KEY_PRUEBAS_SAFELINK',
  'EMAIL_SAFELINK',
  'PASSWORD_SAFELINK',
  'ID_CLIENTE_SAFELINK',
  'ID_RAZON_SOCIAL_SAFELINK',
  'ID_MY_SAFELINK',
  'URL_SICOFI',
  'CORREO_SICOFI',
  'PASSWORD_SICOFI',
] as const;

const VARIABLES_URL = [
  'HOST_FRONTEND',
  'HOST_BACKEND_IMG_EMAIL',
  'URL_LOGIN_API_SAFELINK',
  'URL_API_SAFELINK',
  'URL_SICOFI',
];

//OPCIONALES CON VALOR POR OMISION; SI SE DEFINEN DEBEN SER NUMEROS ENTEROS DENTRO DEL RANGO
const VARIABLES_NUMERICAS: Record<string, { minimo: number; maximo: number }> =
  {
    PORT: { minimo: 1, maximo: 65535 },
    PUERTO_DB: { minimo: 1, maximo: 65535 },
    CONEXIONES_DB: { minimo: 1, maximo: 200 },
    TIEMPO_LIMITE_PROVEEDOR_MS: { minimo: 1000, maximo: 600000 },
    HASH_SALT: { minimo: 4, maximo: 15 },
  };

const AMBIENTES = ['development', 'production', 'test'];
const LARGO_MINIMO_SECRETO = 32;

const vacio = (valor: string | undefined) =>
  valor === undefined || valor.trim() === '';

export const erroresDeEntorno = (entorno: Entorno): string[] => {
  const errores: string[] = [];

  const faltantes = VARIABLES_OBLIGATORIAS.filter((nombre) =>
    vacio(entorno[nombre]),
  );
  if (faltantes.length > 0) {
    errores.push(
      `Faltan variables obligatorias en el .env: ${faltantes.join(', ')}`,
    );
  }

  for (const nombre of VARIABLES_URL) {
    const valor = entorno[nombre];
    if (vacio(valor)) continue;
    try {
      const url = new URL(valor!);
      if (!['http:', 'https:'].includes(url.protocol)) throw new Error();
    } catch {
      errores.push(
        `${nombre} debe ser una dirección que empiece con http:// o https://`,
      );
    }
  }

  for (const [nombre, { minimo, maximo }] of Object.entries(
    VARIABLES_NUMERICAS,
  )) {
    const valor = entorno[nombre];
    if (vacio(valor)) continue;
    const numero = Number(valor);
    if (!Number.isInteger(numero) || numero < minimo || numero > maximo) {
      errores.push(
        `${nombre} debe ser un número entero entre ${minimo} y ${maximo}`,
      );
    }
  }

  if (!vacio(entorno.NODE_ENV) && !AMBIENTES.includes(entorno.NODE_ENV!)) {
    errores.push(`NODE_ENV debe ser uno de: ${AMBIENTES.join(', ')}`);
  }

  if (
    !vacio(entorno.TIPO_DB) &&
    !['mysql', 'mariadb'].includes(entorno.TIPO_DB!)
  ) {
    errores.push('TIPO_DB debe ser mysql o mariadb');
  }

  if (
    !vacio(entorno.SINCRONIZAR_ESQUEMA) &&
    !['true', 'false'].includes(entorno.SINCRONIZAR_ESQUEMA!)
  ) {
    errores.push('SINCRONIZAR_ESQUEMA debe ser true o false');
  }

  return errores;
};

//NO DETIENEN EL ARRANQUE (PARA NO DEJAR FUERA DE SERVICIO A PRODUCCION AL PUBLICAR), PERO SE MUESTRAN EN EL REGISTRO
export const avisosDeEntorno = (entorno: Entorno): string[] => {
  const avisos: string[] = [];
  if (
    !vacio(entorno.SECRET_JWT) &&
    entorno.SECRET_JWT!.length < LARGO_MINIMO_SECRETO
  ) {
    avisos.push(
      `SECRET_JWT tiene menos de ${LARGO_MINIMO_SECRETO} caracteres: conviene cambiarlo por uno más largo (ver SEG-03)`,
    );
  }
  if (entorno.NODE_ENV !== 'production' && entorno.NODE_ENV !== 'test') {
    avisos.push(
      'NODE_ENV no es "production": la cookie de sesión no lleva Secure. En el servidor debe ser production',
    );
  }
  return avisos;
};

//FUNCION validate DE ConfigModule: RECIBE process.env YA COMBINADO CON EL .env
export const validarEntorno = (entorno: Entorno): Entorno => {
  const errores = erroresDeEntorno(entorno);
  if (errores.length > 0) {
    throw new Error(
      `Configuración inválida, el backend no arranca:\n- ${errores.join('\n- ')}`,
    );
  }
  //EN LAS PRUEBAS AUTOMATICAS EL SECRETO ES FICTICIO A PROPOSITO: NO SE LLENA EL REGISTRO DE AVISOS
  if (entorno.NODE_ENV !== 'test') {
    avisosDeEntorno(entorno).forEach((aviso) =>
      console.warn(`[Configuración] ${aviso}`),
    );
  }
  return entorno;
};
