import { HttpException, HttpStatus } from '@nestjs/common';
import { AxiosError, AxiosHeaders } from 'axios';
import { ThrowErrorService } from './throw-error.service';
import { ErrorParaUsuario } from './error-para-usuario';

const errorProveedor = (status: number, data: unknown) => {
  const config = { headers: new AxiosHeaders() } as any;
  return new AxiosError(
    'fallo',
    'ERR_BAD_RESPONSE',
    config,
    {},
    { status, data, statusText: '', headers: {}, config },
  );
};

const capturar = (fn: () => never): HttpException => {
  try {
    fn();
  } catch (error) {
    return error as HttpException;
  }
  throw new Error('no lanzó');
};

describe('SEG-20: errores de proveedores e internos', () => {
  const servicio = new ThrowErrorService();
  beforeAll(() =>
    jest
      .spyOn((servicio as any).logger, 'error')
      .mockImplementation(() => undefined),
  );

  it('el proveedor rechaza los datos: 422 con su mensaje, sin etiquetas', () => {
    const error = capturar(() =>
      servicio.throwErrorService(
        'el envío a Safelink',
        errorProveedor(400, { message: '<b>Placa</b> inválida' }),
      ),
    );
    expect(error.getStatus()).toBe(HttpStatus.UNPROCESSABLE_ENTITY);
    expect(error.message).toBe(
      'Error (el envío a Safelink): el proveedor rechazó los datos: Placa inválida',
    );
  });

  it('el proveedor falla o rechaza credenciales: 502 sin su texto', () => {
    const caido = capturar(() =>
      servicio.throwErrorService(
        'timbrar',
        errorProveedor(500, { message: 'NullPointerException at mx.sicofi' }),
      ),
    );
    expect(caido.getStatus()).toBe(HttpStatus.BAD_GATEWAY);
    expect(caido.message).not.toMatch(/NullPointer/);
    const credenciales = capturar(() =>
      servicio.throwErrorService(
        'token',
        errorProveedor(401, { message: 'user x not found' }),
        HttpStatus.UNAUTHORIZED,
      ),
    );
    expect(credenciales.getStatus()).toBe(HttpStatus.BAD_GATEWAY);
    expect(credenciales.message).toMatch(/credenciales configuradas/);
    expect(credenciales.message).not.toMatch(/user x/);
  });

  it('un error interno no muestra su texto; ErrorParaUsuario sí', () => {
    const interno = capturar(() =>
      servicio.throwErrorService(
        'generar PDF',
        new TypeError("Cannot read properties of undefined (reading 'x')"),
      ),
    );
    expect(interno.getStatus()).toBe(HttpStatus.INTERNAL_SERVER_ERROR);
    expect(interno.message).toBe(
      'Error (generar PDF): ocurrió un error interno.',
    );
    const paraUsuario = capturar(() =>
      servicio.throwErrorService(
        'descargar',
        new ErrorParaUsuario('SICOFI no regresó el PDF de la factura'),
      ),
    );
    expect(paraUsuario.message).toBe(
      'Error (descargar): SICOFI no regresó el PDF de la factura',
    );
  });

  it('un HttpException propio pasa sin cambios', () => {
    const propio = new HttpException(
      'Ya está certificado',
      HttpStatus.CONFLICT,
    );
    expect(
      capturar(() => servicio.throwErrorService('certificar', propio)),
    ).toBe(propio);
  });
});
