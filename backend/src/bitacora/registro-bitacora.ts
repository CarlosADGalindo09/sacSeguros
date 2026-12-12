import { AsyncLocalStorage } from 'async_hooks';
import { Request } from 'express';
import { EntityManager } from 'typeorm';
import { Bitacora } from './entities/bitacora.entity';

//CONCEPTOS NUEVOS (LOS ANTERIORES 1-9 YA EXISTEN EN conceptos_bitacora). SE CREAN SOLOS LA PRIMERA VEZ QUE SE USAN
export const CONCEPTOS = {
  INICIO_SESION: 'INICIO SESION',
  INTENTO_FALLIDO: 'INTENTO FALLIDO DE INICIO DE SESION',
  CIERRE_SESION: 'CERRO SESION',
  SOLICITUD_RECUPERACION: 'SOLICITO RECUPERAR SU CONTRASEÑA',
  RESTABLECIO_PASSWORD: 'RESTABLECIO SU CONTRASEÑA',
  DESCARGA: 'DESCARGO UN ARCHIVO',
  ENVIO_CORREO: 'ENVIO UN CORREO',
  ACCION: 'REALIZO UNA ACCION',
  ERROR: 'ERROR AL REALIZAR UNA ACCION',
} as const;

export const RESULTADO_EXITO = 'EXITO';
export const RESULTADO_ERROR = 'ERROR';

//DATOS DE LA PETICION EN CURSO. LOS LLENA BitacoraInterceptor Y LOS LEE BitacoraService AL REGISTRAR
export interface ContextoBitacora {
  ip: string | null;
  navegador: string | null;
  ruta: string;
  //SE ARMA AL REGISTRAR: EL ARCHIVO Y EL CUERPO MULTIPART LOS LLENA DESPUES EL FileInterceptor DE LA RUTA
  obtenerDetalle: () => Record<string, unknown>;
  //INDICA QUE EL SERVICIO YA REGISTRO EL MOVIMIENTO (PARA NO DUPLICARLO CON EL REGISTRO GENERICO)
  registrado: boolean;
}

export const almacenBitacora = new AsyncLocalStorage<ContextoBitacora>();

const CLAVES_OCULTAS =
  /pass|token|secret|contrase|firma|sello|cadena|xml|base64|cookie/i;
const LARGO_MAXIMO_TEXTO = 300;
const LARGO_MAXIMO_DETALLE = 20000;

//COPIA LOS DATOS QUITANDO CONTRASEÑAS, TOKENS Y TEXTOS ENORMES PARA QUE LA BITACORA NO GUARDE INFORMACION SENSIBLE
export const limpiarDatos = (valor: unknown, profundidad = 0): unknown => {
  if (valor === null || valor === undefined) return valor;
  if (profundidad > 4) return '[...]';
  if (typeof valor === 'string')
    return valor.length > LARGO_MAXIMO_TEXTO
      ? `${valor.slice(0, LARGO_MAXIMO_TEXTO)}...`
      : valor;
  if (typeof valor !== 'object') return valor;
  if (Buffer.isBuffer(valor)) return '[ARCHIVO]';
  if (Array.isArray(valor)) {
    const lista = valor
      .slice(0, 50)
      .map((item) => limpiarDatos(item, profundidad + 1));
    return valor.length > 50
      ? [...lista, `... ${valor.length - 50} mas`]
      : lista;
  }

  return Object.fromEntries(
    Object.entries(valor as Record<string, unknown>).map(([clave, dato]) => [
      clave,
      CLAVES_OCULTAS.test(clave)
        ? '[OCULTO]'
        : limpiarDatos(dato, profundidad + 1),
    ]),
  );
};

export const obtenerIp = (req: Request): string | null => {
  //SEG-15: req.ip YA TOMA LA IP REAL DE x-forwarded-for, PERO SOLO CUANDO LA PETICION LLEGA DE UN PROXY DE CONFIANZA
  //(trust proxy EN main.ts). ANTES SE LEIA EL ENCABEZADO TAL COMO LLEGABA Y EL CLIENTE PODIA ELEGIR LA IP REGISTRADA
  const ip = req.ip || req.socket?.remoteAddress || null;
  return ip ? ip.replace(/^::ffff:/, '').slice(0, 60) : null;
};

export const describirNavegador = (
  userAgent: string | undefined,
): string | null => {
  if (!userAgent) return null;

  const version = (patron: RegExp) => userAgent.match(patron)?.[1];
  const navegador =
    (version(/Edg\/(\d+)/) && `Edge ${version(/Edg\/(\d+)/)}`) ||
    (version(/OPR\/(\d+)/) && `Opera ${version(/OPR\/(\d+)/)}`) ||
    (version(/Firefox\/(\d+)/) && `Firefox ${version(/Firefox\/(\d+)/)}`) ||
    (version(/Chrome\/(\d+)/) && `Chrome ${version(/Chrome\/(\d+)/)}`) ||
    (version(/Version\/(\d+)[\d.]* .*Safari/) &&
      `Safari ${version(/Version\/(\d+)[\d.]* .*Safari/)}`) ||
    'Otro navegador';

  const sistema =
    (/Windows/.test(userAgent) && 'Windows') ||
    (/Android/.test(userAgent) && 'Android') ||
    (/iPhone|iPad|iPod/.test(userAgent) && 'iOS') ||
    (/Mac OS X/.test(userAgent) && 'macOS') ||
    (/Linux/.test(userAgent) && 'Linux') ||
    'Otro sistema';

  return `${navegador} · ${sistema}`.slice(0, 120);
};

//NOMBRE DEL REGISTRO TOMADO DE LOS DATOS ENVIADOS (nomCliente, nomBeneficiario, ETC.) PARA LA DESCRIPCION
export const nombreDelRegistro = (
  detalle: Record<string, unknown> | undefined,
): string | null => {
  const cuerpo = detalle?.body;
  if (!cuerpo || typeof cuerpo !== 'object') return null;
  const nombre = Object.entries(cuerpo as Record<string, unknown>).find(
    ([clave, valor]) =>
      /^nom[A-Z]/.test(clave) && typeof valor === 'string' && valor.trim(),
  );
  return nombre ? String(nombre[1]).trim().slice(0, 120) : null;
};

const cacheConceptos = new Map<string, Promise<number>>();
const cacheNombres = new Map<number, Promise<string>>();

//ID DEL CONCEPTO POR SU NOMBRE; SI NO EXISTE SE CREA (ASI NO HACE FALTA UNA MIGRACION NI CHOCAR CON IDS DE PRODUCCION)
export const idConcepto = (
  manager: EntityManager,
  nombre: string,
): Promise<number> => {
  if (!cacheConceptos.has(nombre)) {
    const consulta = (async () => {
      const [existente] = await manager.query(
        'SELECT idConceptoBitacora FROM conceptos_bitacora WHERE nomConceptoBitacora = ? LIMIT 1',
        [nombre],
      );
      if (existente) return Number(existente.idConceptoBitacora);
      const resultado = await manager.query(
        'INSERT INTO conceptos_bitacora (nomConceptoBitacora) VALUES (?)',
        [nombre],
      );
      return Number(resultado.insertId);
    })();
    //SI FALLA SE QUITA DEL CACHE PARA REINTENTAR LA SIGUIENTE VEZ
    consulta.catch(() => cacheConceptos.delete(nombre));
    cacheConceptos.set(nombre, consulta);
  }
  return cacheConceptos.get(nombre)!;
};

export const nombreConcepto = (
  manager: EntityManager,
  id: number,
): Promise<string> => {
  if (!cacheNombres.has(id)) {
    const consulta = manager
      .query(
        'SELECT nomConceptoBitacora FROM conceptos_bitacora WHERE idConceptoBitacora = ? LIMIT 1',
        [id],
      )
      .then(([fila]) => fila?.nomConceptoBitacora ?? 'REALIZO UNA ACCION');
    consulta.catch(() => cacheNombres.delete(id));
    cacheNombres.set(id, consulta);
  }
  return cacheNombres.get(id)!;
};

//CAMPOS QUE SE TOMAN DE LA PETICION EN CURSO (IP, NAVEGADOR, RUTA Y DATOS ENVIADOS)
export const datosDeLaPeticion = (
  contexto: ContextoBitacora | undefined,
): Partial<Bitacora> => {
  if (!contexto) return {};

  let detalle = JSON.stringify(contexto.obtenerDetalle());
  if (detalle.length > LARGO_MAXIMO_DETALLE) {
    detalle = JSON.stringify({
      aviso: 'El detalle era demasiado grande y se recortó',
      inicio: detalle.slice(0, LARGO_MAXIMO_DETALLE),
    });
  }

  return {
    ipB: contexto.ip,
    navegadorB: contexto.navegador,
    rutaB: contexto.ruta.slice(0, 255),
    detalleB: detalle === '{}' ? null : detalle,
  };
};
