import { NestExpressApplication } from '@nestjs/platform-express';
import { createServer, Server } from 'http';
import { AddressInfo } from 'net';
import { DataSource } from 'typeorm';
import { SegurosService } from 'src/seguros/seguros.service';
import {
  crearAplicacion,
  crearRegistro,
  DatosPrueba,
  sembrarDatos,
} from './utils/aplicacion';

//FASE 2: ENVIAR A SAFELINK (ERR-05), CERTIFICAR (VAL-07) Y ELIMINAR (BD-02)
describe('Seguros: envío, certificación y eliminación', () => {
  let app: NestExpressApplication;
  let bd: DataSource;
  let d: DatosPrueba;
  let servicio: SegurosService;
  let safelink: Server;
  let llamadas: string[] = [];
  //RETRASO SIMULADO DE SAFELINK EN genDraft Y certificarOperacion
  let retrasoMs = 0;
  const pendientes = new Set<NodeJS.Timeout>();

  beforeAll(async () => {
    process.env.TIEMPO_LIMITE_PROVEEDOR_MS = '5000';
    app = await crearAplicacion();
    bd = app.get(DataSource);
    d = await sembrarDatos(bd);
    servicio = app.get(SegurosService);

    safelink = createServer((req, res) => {
      const ruta = req.url ?? '';
      req.resume();
      req.on('end', () => {
        const lento =
          ruta.includes('/genDraft') || ruta.includes('/certificarOperacion');
        const t = setTimeout(
          () => {
            pendientes.delete(t);
            if (res.destroyed) return;
            llamadas.push(ruta);
            const cuerpo = ruta.includes('/login')
              ? { token: 'prueba' }
              : ruta.includes('/getTipoCambio')
                ? { data: { id: 1, tipo_cambio: 20 } }
                : ruta.includes('/getPolizaAutomatica')
                  ? { payload: { atributo: { id: 9, is_deducible: false } } }
                  : ruta.includes('/findAtributoMarine')
                    ? { atributo: { id: 8 } }
                    : ruta.includes('/genDraft')
                      ? {
                          data: {
                            id: 777,
                            no_operacion: 'OP-777',
                            no_seguridad: 'NS-777',
                            totalOperacion: {
                              subTotal: 100,
                              montoIva: 16,
                              importe: 116,
                            },
                          },
                        }
                      : {};
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify(cuerpo));
          },
          lento ? retrasoMs : 0,
        );
        pendientes.add(t);
      });
    });
    await new Promise<void>((listo) => safelink.listen(0, '127.0.0.1', listo));
    const url = `http://127.0.0.1:${(safelink.address() as AddressInfo).port}`;
    process.env.URL_API_SAFELINK = url;
    process.env.URL_LOGIN_API_SAFELINK = url;
  });

  afterAll(async () => {
    pendientes.forEach(clearTimeout);
    safelink?.closeAllConnections();
    safelink?.close();
    await app?.close();
  });

  beforeEach(() => {
    llamadas = [];
    retrasoMs = 0;
  });

  const crearSeguro = (datos: Record<string, unknown> = {}) =>
    crearRegistro(bd, 'seguros', {
      idTipoSolicitudSeg: 17980,
      idClienteBaseSeg: d.a.clienteBase,
      idBeneficiarioSeg: d.a.beneficiario,
      idClienteSeg: d.a.cliente,
      idDomicilioClienteSeg: d.a.domicilio,
      idUsuarioSeg: d.a.idUsuario,
      idEstatusSeg: 0,
      idFacturaSeg: 0,
      idEstadoOrigenCoberturaSeg: d.estado,
      idEstadoDestinoCoberturaSeg: d.estado,
      costoMercanciaMxnSeg: 1_000_000,
      tipoCambioMxnSeg: 20,
      ...datos,
    });
  const leerSeguro = async (id: number) =>
    (await bd.query('SELECT * FROM seguros WHERE idSeguro=?', [id]))[0];
  const contar = (texto: string) =>
    llamadas.filter((ruta) => ruta.includes(texto)).length;
  const estatusDe = (resultados: PromiseSettledResult<unknown>[]) =>
    resultados
      .map((r) =>
        r.status === 'fulfilled'
          ? 200
          : (r.reason as { status?: number }).status,
      )
      .sort();

  describe('ERR-05: enviar una solicitud a Safelink', () => {
    it('dos envíos al mismo tiempo: uno responde 409 y solo se crea un borrador en Safelink', async () => {
      retrasoMs = 400;
      const id = await crearSeguro();
      const resultados = await Promise.allSettled([
        servicio.sendSolicitudSafeLink(id, d.sac),
        servicio.sendSolicitudSafeLink(id, d.sac),
      ]);
      expect(estatusDe(resultados)).toEqual([200, 409]);
      expect(contar('/genDraft')).toBe(1);
      expect(Number((await leerSeguro(id)).idEstatusSeg)).toBe(2);
    });

    it.each([1, 2, 3, 4, 5])(
      'en estatus %i responde 409 y no llama a Safelink',
      async (idEstatusSeg) => {
        const id = await crearSeguro({ idEstatusSeg });
        await expect(
          servicio.sendSolicitudSafeLink(id, d.sac),
        ).rejects.toMatchObject({ status: 409 });
        expect(contar('/genDraft')).toBe(0);
        expect(Number((await leerSeguro(id)).idEstatusSeg)).toBe(idEstatusSeg);
      },
    );

    it('guarda el tipo de cambio de Safelink y la suma del contenedor asegurado en pesos', async () => {
      const id = await crearSeguro({
        tipoCambioMxnSeg: 1,
        isContenedorAseguradoSeg: true,
        isRemolqueFullSeg: true,
        sumaAseguradaContenedorUnoSeg: 100,
        sumaAseguradaContenedorDosSeg: 50,
      });
      await servicio.sendSolicitudSafeLink(id, d.sac);
      const guardado = await leerSeguro(id);
      expect(Number(guardado.tipoCambioMxnSeg)).toBe(20);
      expect(Number(guardado.sumaAseguradaContenedorUnoSeg)).toBe(2000);
      expect(Number(guardado.sumaAseguradaContenedorDosSeg)).toBe(1000);
      expect(Number(guardado.idSeguroSafelinkSeg)).toBe(777);
    });

    it('carga sin contenedor asegurado deja la suma del contenedor en 0', async () => {
      const id = await crearSeguro({ sumaAseguradaContenedorUnoSeg: 100 });
      await servicio.sendSolicitudSafeLink(id, d.sac);
      expect(Number((await leerSeguro(id)).sumaAseguradaContenedorUnoSeg)).toBe(
        0,
      );
    });
  });

  describe('VAL-07: certificar un borrador', () => {
    it('dos certificaciones al mismo tiempo: una responde 409 y Safelink recibe una sola', async () => {
      retrasoMs = 400;
      const id = await crearSeguro({
        idEstatusSeg: 1,
        idSeguroSafelinkSeg: 555,
      });
      const resultados = await Promise.allSettled([
        servicio.certificarSafeLink(id, {} as any, d.sac),
        servicio.certificarSafeLink(id, {} as any, d.sac),
      ]);
      expect(estatusDe(resultados)).toEqual([200, 409]);
      expect(contar('/certificarOperacion')).toBe(1);
      expect(Number((await leerSeguro(id)).idEstatusSeg)).toBe(2);
    });

    it.each([0, 2, 3, 4, 5])(
      'en estatus %i responde 409 y no llama a Safelink',
      async (idEstatusSeg) => {
        const id = await crearSeguro({
          idEstatusSeg,
          idSeguroSafelinkSeg: 555,
        });
        await expect(
          servicio.certificarSafeLink(id, {} as any, d.sac),
        ).rejects.toMatchObject({ status: 409 });
        expect(contar('/certificarOperacion')).toBe(0);
      },
    );

    it('calcula la suma con los datos guardados, no con los que manda la pantalla', async () => {
      const id = await crearSeguro({
        idEstatusSeg: 1,
        idSeguroSafelinkSeg: 555,
        isContenedorAseguradoSeg: true,
        sumaAseguradaContenedorUnoSeg: 100,
      });
      const enviado = {
        sumaAseguradaContenedorUnoSeg: 999_999,
        tipoCambioMxnSeg: 1000,
        isContenedorAseguradoSeg: true,
        isRemolqueFullSeg: true,
        sumaAseguradaContenedorDosSeg: 999_999,
      };
      await servicio.certificarSafeLink(id, enviado as any, d.sac);
      const guardado = await leerSeguro(id);
      expect(Number(guardado.sumaAseguradaContenedorUnoSeg)).toBe(2000);
      expect(Number(guardado.sumaAseguradaContenedorDosSeg)).toBe(0);
    });
  });

  describe('BD-02: eliminar un seguro', () => {
    it('elimina una solicitud sin factura', async () => {
      const id = await crearSeguro();
      await servicio.remove(id, d.sac);
      expect(await leerSeguro(id)).toBeUndefined();
    });

    it.each([1, 2, 3, 4, 5])(
      'en estatus %i responde 409 y no borra',
      async (idEstatusSeg) => {
        const id = await crearSeguro({ idEstatusSeg });
        await expect(servicio.remove(id, d.sac)).rejects.toMatchObject({
          status: 409,
        });
        expect(await leerSeguro(id)).toBeDefined();
      },
    );

    it('con factura responde 409 y no borra', async () => {
      const id = await crearSeguro({ idFacturaSeg: 99 });
      await expect(servicio.remove(id, d.sac)).rejects.toMatchObject({
        status: 409,
      });
      expect(await leerSeguro(id)).toBeDefined();
    });

    it('un seguro que no existe responde 404', async () => {
      await expect(servicio.remove(987654, d.sac)).rejects.toMatchObject({
        status: 404,
      });
    });
  });
});
