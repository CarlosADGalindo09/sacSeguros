import { AsyncLocalStorage } from 'async_hooks';
import { randomUUID } from 'crypto';
import { NextFunction, Request, Response } from 'express';

/**
 * ERR-01: NUMERO DE SEGUIMIENTO DE CADA PETICION. SE REGRESA EN EL ENCABEZADO X-Request-Id Y EN LOS ERRORES, Y SE ESCRIBE
 * EN EL REGISTRO DEL SERVIDOR, PARA RELACIONAR LO QUE VE EL USUARIO CON LO QUE QUEDO REGISTRADO.
 * SI EL CLIENTE (APP O NGINX) YA MANDA UNO VALIDO SE CONSERVA; SI NO, SE GENERA.
 */
interface ContextoPeticion {
  requestId: string;
}

const almacen = new AsyncLocalStorage<ContextoPeticion>();
const PATRON_ID = /^[A-Za-z0-9._-]{8,64}$/;
export const ENCABEZADO_ID = 'X-Request-Id';

export const asignarIdPeticion = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const recibido = req.header(ENCABEZADO_ID);
  const requestId =
    recibido && PATRON_ID.test(recibido) ? recibido : randomUUID();
  (req as Request & { requestId?: string }).requestId = requestId;
  res.setHeader(ENCABEZADO_ID, requestId);
  almacen.run({ requestId }, () => next());
};

export const idPeticionActual = (): string | undefined =>
  almacen.getStore()?.requestId;
