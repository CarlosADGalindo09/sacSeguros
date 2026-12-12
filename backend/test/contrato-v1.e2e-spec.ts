import { NestExpressApplication } from '@nestjs/platform-express';
import * as request from 'supertest';
import { DataSource } from 'typeorm';
import { UsuariosService } from 'src/usuarios/usuarios.service';
import {
  crearAplicacion,
  crearCliente,
  DatosPrueba,
  sembrarDatos,
} from './utils/aplicacion';

//ARQ-01 Y ERR-01: CONTRATO DE /api/v1. LAS RUTAS SIN VERSION DEBEN RESPONDER EXACTAMENTE COMO ANTES
describe('Contrato /api/v1', () => {
  let app: NestExpressApplication;
  let pedir: ReturnType<typeof crearCliente>;
  let d: DatosPrueba;

  beforeAll(async () => {
    app = await crearAplicacion();
    d = await sembrarDatos(app.get(DataSource));
    pedir = crearCliente(app);
  });

  afterAll(() => app?.close());

  it('una respuesta exitosa va en { data, meta.requestId } y el número coincide con X-Request-Id', async () => {
    const v1 = await pedir('get', '/v1/health');
    expect(v1.status).toBe(200);
    expect(v1.body.data).toMatchObject({ estado: 'ok', baseDatos: 'ok' });
    expect(v1.body.meta.requestId).toBe(v1.headers['x-request-id']);

    const anterior = await pedir('get', '/health');
    expect(anterior.body).toMatchObject({ estado: 'ok' });
    expect(anterior.body.data).toBeUndefined();
    expect(anterior.headers['x-request-id']).toBeTruthy();
  });

  it('respeta un X-Request-Id válido enviado por el cliente y reemplaza uno inválido', async () => {
    const propio = await request(app.getHttpServer())
      .get('/api/v1/health')
      .set('X-Request-Id', 'app-movil-12345678');
    expect(propio.headers['x-request-id']).toBe('app-movil-12345678');
    const invalido = await request(app.getHttpServer())
      .get('/api/v1/health')
      .set('X-Request-Id', '<script>');
    expect(invalido.headers['x-request-id']).not.toBe('<script>');
  });

  it('sin sesión: v1 responde { error: { code: SIN_SESION } }; la ruta anterior conserva su formato', async () => {
    const v1 = await pedir('get', '/v1/seguros');
    expect(v1.status).toBe(401);
    expect(v1.body.error).toMatchObject({
      code: 'SIN_SESION',
      requestId: v1.headers['x-request-id'],
    });
    expect(typeof v1.body.error.message).toBe('string');

    const anterior = await pedir('get', '/seguros');
    expect(anterior.status).toBe(401);
    expect(anterior.body).toMatchObject({ statusCode: 401 });
    expect(anterior.body.error).not.toHaveProperty('code');
  });

  it('datos inválidos: v1 marca cada campo en details; la ruta anterior conserva message como lista', async () => {
    const cuerpo = { correoU: 'no-es-correo', passwordU: '', extra: 1 };
    const v1 = await pedir('post', '/v1/auth/login', undefined, cuerpo);
    expect(v1.status).toBe(400);
    expect(v1.body.error.code).toBe('DATOS_INVALIDOS');
    const campos = v1.body.error.details.map(
      (detalle: { field: string }) => detalle.field,
    );
    expect(campos).toEqual(
      expect.arrayContaining(['correoU', 'passwordU', 'extra']),
    );

    const anterior = await pedir('post', '/auth/login', undefined, cuerpo);
    expect(anterior.status).toBe(400);
    expect(Array.isArray(anterior.body.message)).toBe(true);
    expect(anterior.body.message.length).toBeGreaterThan(0);
  });

  it('SEG-20: un error interno no muestra su texto, ni en v1 ni en la ruta anterior', async () => {
    const espia = jest
      .spyOn(UsuariosService.prototype, 'findAll')
      .mockRejectedValue(new Error('detalle interno: tabla usuarios'));
    try {
      const v1 = await pedir('get', '/v1/usuarios', d.admin);
      expect(v1.status).toBe(500);
      expect(v1.body.error).toMatchObject({
        code: 'ERROR_INTERNO',
        requestId: v1.headers['x-request-id'],
      });
      expect(JSON.stringify(v1.body)).not.toMatch(/detalle interno/);

      const anterior = await pedir('get', '/usuarios', d.admin);
      expect(anterior.status).toBe(500);
      expect(JSON.stringify(anterior.body)).not.toMatch(/detalle interno/);
    } finally {
      espia.mockRestore();
    }
  });

  it('el contrato OpenAPI publica solo rutas v1', async () => {
    const { status, body } = await request(app.getHttpServer()).get(
      '/api/docs/openapi.json',
    );
    expect(status).toBe(200);
    const rutas = Object.keys(body.paths);
    //VARIOS METODOS COMPARTEN RUTA: HAY MAS DE 140 RUTAS DISTINTAS
    expect(rutas.length).toBeGreaterThan(140);
    expect(rutas.every((ruta) => ruta.startsWith('/api/v1/'))).toBe(true);
    expect(rutas).toContain('/api/v1/health');
  });
  it('VAL-06: un número en el correo o un RFC con símbolos responden 400 con el campo, no 500', async () => {
    const login = await pedir('post', '/v1/auth/login', undefined, {
      correoU: 123,
      passwordU: 'x',
    });
    expect(login.status).toBe(400);
    expect(
      login.body.error.details.map(
        (detalle: { field: string }) => detalle.field,
      ),
    ).toContain('correoU');
    expect(
      (
        await pedir('post', '/auth/login', undefined, {
          correoU: 123,
          passwordU: 'x',
        })
      ).status,
    ).toBe(400);

    const alta = await pedir('post', '/v1/clientes', d.sac, {
      idClienteBaseC: d.a.clienteBase,
      nomCliente: 'RFC MALO',
      rfcC: 'ABC-010101AB',
      idRegimenFiscalC: d.regimen,
      idFormaPagoC: d.formaPago,
      correoC: 'rfc@ejemplo.com',
      codigoPostalC: '64000',
      idPaisC: d.pais,
      idEstadoC: d.estado,
      municipioC: 'M',
      coloniaC: 'C',
      calleC: 'C',
    });
    expect(alta.status).toBe(400);
    const rfc = alta.body.error.details.find(
      (detalle: { field: string }) => detalle.field === 'rfcC',
    );
    expect(rfc).toBeDefined();
  });
});
