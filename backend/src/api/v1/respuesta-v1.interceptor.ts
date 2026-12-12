import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
  StreamableFile,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { Observable, map } from 'rxjs';
import { esRutaV1, MetaV1 } from './formato-v1';

//ERR-01: UN LISTADO PAGINADO SE REGRESA CON ESTA CLASE PARA QUE EL INTERCEPTOR AGREGUE page, pageSize Y total A meta
export class ResultadoPaginado<T> {
  constructor(
    readonly data: T[],
    readonly meta: { page: number; pageSize: number; total: number },
  ) {}
}

/**
 * ERR-01: EN /api/v1 TODA RESPUESTA EXITOSA EN JSON SE ENVUELVE COMO { data, meta: { requestId } }.
 * LAS DESCARGAS (ARCHIVOS, PDF, EXCEL) Y LAS RUTAS SIN VERSION NO SE TOCAN.
 */
@Injectable()
export class RespuestaV1Interceptor implements NestInterceptor {
  intercept(
    contexto: ExecutionContext,
    siguiente: CallHandler,
  ): Observable<unknown> {
    if (contexto.getType() !== 'http') return siguiente.handle();
    const req = contexto
      .switchToHttp()
      .getRequest<Request & { requestId?: string }>();
    if (!esRutaV1(req.originalUrl)) return siguiente.handle();
    const res = contexto.switchToHttp().getResponse<Response>();

    return siguiente.handle().pipe(
      map((valor) => {
        if (
          res.headersSent ||
          valor instanceof StreamableFile ||
          Buffer.isBuffer(valor)
        )
          return valor;
        const tipo = String(res.getHeader('Content-Type') ?? '');
        if (tipo && !tipo.includes('json')) return valor;

        const meta: MetaV1 = { requestId: req.requestId };
        if (valor instanceof ResultadoPaginado) {
          return { data: valor.data, meta: { ...valor.meta, ...meta } };
        }
        return { data: valor ?? null, meta };
      }),
    );
  }
}
