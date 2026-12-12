import {
  CallHandler,
  ExecutionContext,
  HttpException,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Request } from 'express';
import { Observable, tap } from 'rxjs';
import { BitacoraService } from './bitacora.service';
import {
  CONCEPTOS,
  ContextoBitacora,
  RESULTADO_ERROR,
  almacenBitacora,
  describirNavegador,
  limpiarDatos,
  obtenerIp,
} from './registro-bitacora';

const METODOS_MODIFICAN = ['POST', 'PUT', 'PATCH', 'DELETE'];
const RUTA_DESCARGA = /download|descargar|constancia$/i;
const RUTA_CORREO = /mail|enviar/i;
//ESTAS RUTAS REGISTRAN SUS PROPIOS EVENTOS (SESION Y RECUPERACION DE CONTRASEÑA) O SOLO CONSULTAN
//ARQ-01: TAMBIEN CON EL PREFIJO /api/v1
const RUTAS_EXCLUIDAS =
  /^\/api\/(v1\/)?(auth\/|usuarios\/(forgotPassword|reset-password))|\/leer$/i;

/**
 * GUARDA LOS DATOS DE CADA PETICION (IP, NAVEGADOR, RUTA Y DATOS ENVIADOS) PARA QUE TODOS LOS REGISTROS
 * DE LA BITACORA LOS INCLUYAN, SIN MODIFICAR LAS LLAMADAS A registerBitacora DE CADA MODULO.
 * ADEMAS REGISTRA LAS ACCIONES QUE NO GUARDABAN NADA (DESCARGAS, ENVIOS DE CORREO, PROCESOS) Y LAS QUE FALLAN.
 */
@Injectable()
export class BitacoraInterceptor implements NestInterceptor {
  constructor(private readonly bitacoraService: BitacoraService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    if (context.getType() !== 'http') return next.handle();

    const req = context
      .switchToHttp()
      .getRequest<
        Request & { user?: { userId?: number }; file?: Express.Multer.File }
      >();
    const ruta = req.originalUrl.split('?')[0];

    const obtenerDetalle = () => {
      const detalle: Record<string, unknown> = {};
      if (req.params && Object.keys(req.params).length)
        detalle.params = req.params;
      if (req.query && Object.keys(req.query).length)
        detalle.query = limpiarDatos(req.query);
      if (req.body && Object.keys(req.body).length)
        detalle.body = limpiarDatos(req.body);
      if (req.file)
        detalle.archivo = {
          nombre: req.file.originalname,
          tamano: req.file.size,
        };
      return detalle;
    };

    const contexto: ContextoBitacora = {
      ip: obtenerIp(req),
      navegador: describirNavegador(req.headers['user-agent']),
      ruta: `${req.method} ${ruta}`,
      obtenerDetalle,
      registrado: false,
    };

    const esDescarga = req.method === 'GET' && RUTA_DESCARGA.test(ruta);
    const debeRegistrar =
      (METODOS_MODIFICAN.includes(req.method) || esDescarga) &&
      !RUTAS_EXCLUIDAS.test(ruta);

    const registrarGenerico = (error?: unknown) => {
      const idUsuario = Number(req.user?.userId);
      //SIN USUARIO NO HAY A QUIEN ATRIBUIRLO; SI EL SERVICIO YA REGISTRO EL MOVIMIENTO NO SE DUPLICA
      if (!debeRegistrar || !idUsuario || (contexto.registrado && !error))
        return;

      const { modulo, accion, idRegistro } = describirRuta(ruta);
      const concepto = error
        ? CONCEPTOS.ERROR
        : esDescarga
          ? CONCEPTOS.DESCARGA
          : RUTA_CORREO.test(ruta)
            ? CONCEPTOS.ENVIO_CORREO
            : CONCEPTOS.ACCION;
      const mensajeError =
        error instanceof HttpException
          ? error.message
          : (error as Error | undefined)?.message;

      return almacenBitacora.run(contexto, () =>
        this.bitacoraService.registrarEvento({
          idUsuario,
          nomTabla: modulo,
          concepto,
          idRegistro,
          descripcion: `${concepto} EN ${modulo}: ${accion}${idRegistro ? ` (ID ${idRegistro})` : ''}${mensajeError ? ` - ${mensajeError}` : ''}`,
          resultado: error ? RESULTADO_ERROR : undefined,
        }),
      );
    };

    //EL HANDLER SE EJECUTA DENTRO DEL CONTEXTO PARA QUE BitacoraService LO ENCUENTRE AUNQUE HAYA await DE POR MEDIO
    return new Observable((suscriptor) =>
      almacenBitacora.run(contexto, () =>
        next
          .handle()
          .pipe(
            tap({
              complete: () => void registrarGenerico(),
              error: (error) => void registrarGenerico(error),
            }),
          )
          .subscribe(suscriptor),
      ),
    );
  }
}

//"/api/facturas/download-zip/5" -> { modulo: "FACTURAS", accion: "DOWNLOAD ZIP", idRegistro: 5 }
const describirRuta = (ruta: string) => {
  const segmentos = ruta
    .replace(/^\/api\//, '')
    .split('/')
    .filter(Boolean);
  const numero = segmentos.find((segmento) => /^\d+$/.test(segmento));
  const [modulo = 'SISTEMA', ...resto] = segmentos.filter(
    (segmento) => !/^\d+$/.test(segmento),
  );
  const texto = (valor: string) =>
    valor
      .replace(/[-_]/g, ' ')
      .replace(/([a-z])([A-Z])/g, '$1 $2')
      .toUpperCase();

  return {
    modulo: texto(modulo).slice(0, 55),
    accion: resto.length ? texto(resto.join(' ')) : 'REGISTRO',
    idRegistro: numero ? Number(numero) : 0,
  };
};
