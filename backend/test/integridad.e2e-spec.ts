import * as fs from 'fs';
import { NestExpressApplication } from '@nestjs/platform-express';
import { createServer, Server } from 'http';
import { AddressInfo } from 'net';
import { DataSource, EntityManager } from 'typeorm';
import { ClientesService } from 'src/clientes/clientes.service';
import { DomicilioCliente } from 'src/domicilio-cliente/entities/domicilio-cliente.entity';
import { SegurosService } from 'src/seguros/seguros.service';
import { JwtService } from '@nestjs/jwt';
import * as request from 'supertest';
import { payloadSesion } from 'src/auth/huella-sesion';
import { Usuarios } from 'src/usuarios/entities/usuarios.entity';
import { limitadorIntentos } from 'src/utils/limitador-intentos';
import { MailService } from 'src/usuarios/utils/mail.service';
import {
  crearAplicacion,
  crearCliente,
  crearRegistro,
  DatosPrueba,
  sembrarDatos,
} from './utils/aplicacion';

const VINCULO = {
  idSeguroSafelinkSeg: 555,
  numOperacionSafelinkSeg: 'OP-555',
  numSeguridadSafelinkSeg: 'NS-555',
  subtotalProveedorSeg: '100.00',
  ivaTotalProveedorSeg: '16.00',
  totalProveedorSeg: '116.00',
};

describe('Integridad de seguros y domicilios', () => {
  let app: NestExpressApplication;
  let bd: DataSource;
  let pedir: ReturnType<typeof crearCliente>;
  let d: DatosPrueba;
  let safelink: Server;
  let llamadas: string[] = [];
  let respuestaOperacion: unknown;

  beforeAll(async () => {
    app = await crearAplicacion();
    bd = app.get(DataSource);
    d = await sembrarDatos(bd);
    pedir = crearCliente(app);

    //SAFELINK SIMULADO
    safelink = createServer((req, res) => {
      const ruta = req.url ?? '';
      llamadas.push(ruta);
      const cuerpo = ruta.includes('/login')
        ? { token: 'prueba' }
        : ruta.includes('/getTipoCambio')
          ? { data: { id: 1, tipo_cambio: 20 } }
          : ruta.includes('/getPolizaAutomatica')
            ? { payload: { atributo: { id: 9, is_deducible: false } } }
            : ruta.includes('/getCondicionesPoliza')
              ? { condicionesGenerales: {}, textoDefault: 'TEXTO' }
              : ruta.includes('/updateOperacion')
                ? respuestaOperacion
                : {};
      req.resume();
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify(cuerpo));
    });
    await new Promise<void>((listo) => safelink.listen(0, '127.0.0.1', listo));
    const url = `http://127.0.0.1:${(safelink.address() as AddressInfo).port}`;
    process.env.URL_API_SAFELINK = url;
    process.env.URL_LOGIN_API_SAFELINK = url;
  });

  afterAll(async () => {
    safelink?.close();
    await app?.close();
  });

  beforeEach(() => {
    llamadas = [];
  });

  const crearSeguro = (datos: Record<string, unknown> = {}) =>
    crearRegistro(bd, 'seguros', {
      idTipoSolicitudSeg: 17980,
      idClienteBaseSeg: d.a.clienteBase,
      idBeneficiarioSeg: d.a.beneficiario,
      idClienteSeg: d.a.cliente,
      idDomicilioClienteSeg: d.a.domicilio,
      idUsuarioSeg: d.a.idUsuario,
      idEstatusSeg: 2,
      idEstadoOrigenCoberturaSeg: d.estado,
      idEstadoDestinoCoberturaSeg: d.estado,
      costoMercanciaMxnSeg: 1_000_000,
      tipoCambioMxnSeg: 20,
      ivaAsignadoSeg: 16,
      ...VINCULO,
      ...datos,
    });
  //RESTO DE CAMPOS QUE LA PANTALLA EXIGE EN UNA CARGA (VAL-01)
  const CAPTURA_COMPLETA = () => ({
    fechaCoberturaSeg: '2026-12-20',
    fechaLlegadaSeg: '2026-12-22',
    idTransporteSeg: 2,
    idEmbarqueSeg: 1,
    isGpsSeg: true,
    idTrasladoSeg: 1,
    idPaisOrigenSeg: d.pais,
    idPaisOrigenCoberturaSeg: d.pais,
    idPaisDestinoCoberturaSeg: d.pais,
    idUbicacionBienesSeg: 1,
    mercanciaSeg: 'MERCANCIA',
    idComoditySeg: 1,
    idEmpaqueSeg: 1,
    isRedondoSeg: false,
  });
  const leer = async (tabla: string, llave: string, id: number) =>
    (await bd.query(`SELECT * FROM ${tabla} WHERE ${llave}=?`, [id]))[0];
  const leerSeguro = (id: number) => leer('seguros', 'idSeguro', id);

  describe('BD-01: editar un seguro', () => {
    const edicion = () =>
      ({
        idBeneficiarioSeg: d.a.beneficiario,
        idClienteBaseSeg: d.a.clienteBase,
        idClienteSeg: d.a.cliente,
        idDomicilioClienteSeg: d.a.domicilio,
        numGuiaSeg: 'EDITADA',
        idMonedaSeg: 1,
        costoMercanciaSeg: 2000,
        idEstadoOrigenCoberturaSeg: d.estado,
        idEstadoDestinoCoberturaSeg: d.estado,
        municipioOrigenCoberturaSeg: 'A',
        municipioDestinoCoberturaSeg: 'B',
        ...CAPTURA_COMPLETA(),
      }) as any;

    it.each([2, 3, 4, 5])(
      'en estatus %i responde 409, no llama a Safelink y no cambia nada',
      async (idEstatusSeg) => {
        const id = await crearSeguro({ idEstatusSeg });
        const antes = await leerSeguro(id);
        await expect(
          app.get(SegurosService).update(id, edicion(), d.sac),
        ).rejects.toMatchObject({ status: 409 });
        expect(await leerSeguro(id)).toEqual(antes);
        expect(llamadas).toEqual([]);
      },
    );

    it('un borrador se edita y toma los datos nuevos de Safelink', async () => {
      const id = await crearSeguro({ idEstatusSeg: 1 });
      respuestaOperacion = {
        data: {
          id: 777,
          no_operacion: 'OP-777',
          no_seguridad: 'NS-777',
          totalOperacion: { subTotal: 200, montoIva: 32, importe: 232 },
        },
      };
      await app.get(SegurosService).update(id, edicion(), d.sac);
      expect(await leerSeguro(id)).toMatchObject({
        numGuiaSeg: 'EDITADA',
        idSeguroSafelinkSeg: 777,
        numOperacionSafelinkSeg: 'OP-777',
        totalProveedorSeg: '232.00',
      });
    });

    it('si Safelink no regresa algún dato se conserva el anterior', async () => {
      const id = await crearSeguro({ idEstatusSeg: 1 });
      respuestaOperacion = { data: { totalOperacion: {} } };
      await app.get(SegurosService).update(id, edicion(), d.sac);
      expect(await leerSeguro(id)).toMatchObject({
        numGuiaSeg: 'EDITADA',
        ...VINCULO,
      });
    });
  });

  describe('VAL-01: reglas de captura en el servidor', () => {
    const cargaNueva = (cambios: Record<string, unknown> = {}) => ({
      idProveedorSeg: 1,
      idTipoSolicitudSeg: 17980,
      idClienteBaseSeg: d.a.clienteBase,
      idBeneficiarioSeg: d.a.beneficiario,
      numGuiaSeg: 'GUIA-VAL01',
      idClienteSeg: d.a.cliente,
      idDomicilioClienteSeg: d.a.domicilio,
      idEstadoOrigenCoberturaSeg: d.estado,
      idEstadoDestinoCoberturaSeg: d.estado,
      municipioOrigenCoberturaSeg: 'A',
      municipioDestinoCoberturaSeg: 'B',
      idMonedaSeg: 1,
      costoMercanciaSeg: 1000,
      isRemolqueFullSeg: false,
      isContenedorAseguradoSeg: false,
      isCargaSobredimensionadaSeg: false,
      isMalEstadoMercanciaSeg: false,
      isContinuidadTransitoSeg: false,
      idUsuarioSeg: 0,
      idEstatusSeg: 0,
      ...CAPTURA_COMPLETA(),
      ...cambios,
    });
    const contenedorNuevo = (numContenedorUnoSeg: string) => ({
      ...cargaNueva({
        idTipoSolicitudSeg: 18018,
        idMonedaSeg: 2,
        isContenedorAseguradoSeg: true,
      }),
      numContenedorUnoSeg,
      idTipoContenedorUnoSeg: 1,
      idTamanoContenedorUnoSeg: 1,
      idSumaAseguradaContenedorUnoSeg: 1,
      sumaAseguradaContenedorUnoSeg: 100,
      idCarreteraSeg: 1,
      rutaViajeSeg: 'RUTA',
    });
    const contarSeguros = async () =>
      Number(
        (await bd.query('SELECT COUNT(*) AS total FROM seguros'))[0].total,
      );

    it('una carga sin origen, destino ni mercancía responde 400 con los errores y no llama a Safelink', async () => {
      const antes = await contarSeguros();
      const { status, body } = await pedir(
        'post',
        '/seguros/carga',
        d.sac,
        cargaNueva({
          idEstadoOrigenCoberturaSeg: -1,
          municipioDestinoCoberturaSeg: '',
          mercanciaSeg: '',
        }),
      );
      expect(status).toBe(400);
      expect(body.message).toEqual(
        expect.arrayContaining([
          'El estado de origen es obligatorio',
          'El municipio de destino es obligatorio',
          'La mercancía es obligatoria',
        ]),
      );
      expect(llamadas).toEqual([]);
      expect(await contarSeguros()).toBe(antes);
    });

    it('alta de contenedores: si uno tiene el número incorrecto no se crea ninguno', async () => {
      const antes = await contarSeguros();
      const { status, body } = await pedir(
        'post',
        '/seguros/contenedor',
        d.sac,
        [contenedorNuevo('CSQU3054383'), contenedorNuevo('CSQU3054384')],
      );
      expect(status).toBe(400);
      expect(body.message).toEqual([
        'El número de contenedor CSQU3054384 es incorrecto',
      ]);
      expect(llamadas).toEqual([]);
      expect(await contarSeguros()).toBe(antes);
    });

    it('no acepta un cliente bloqueado', async () => {
      await bd.query('UPDATE clientes SET idEstatusC=2 WHERE idCliente=?', [
        d.a.cliente,
      ]);
      try {
        const { status, body } = await pedir(
          'post',
          '/seguros/carga',
          d.sac,
          cargaNueva(),
        );
        expect(status).toBe(400);
        expect(body.message).toEqual(['El cliente CLIENTE A está bloqueado']);
        expect(llamadas).toEqual([]);
      } finally {
        await bd.query('UPDATE clientes SET idEstatusC=1 WHERE idCliente=?', [
          d.a.cliente,
        ]);
      }
    });

    it('editar un borrador dejando un campo obligatorio vacío responde 400 sin llamar a Safelink', async () => {
      const id = await crearSeguro({
        idEstatusSeg: 1,
        idMonedaSeg: 1,
        costoMercanciaSeg: 1000,
        municipioOrigenCoberturaSeg: 'A',
        municipioDestinoCoberturaSeg: 'B',
        ...CAPTURA_COMPLETA(),
      });
      const antes = await leerSeguro(id);
      await expect(
        app
          .get(SegurosService)
          .update(
            id,
            { idBeneficiarioSeg: d.a.beneficiario, mercanciaSeg: ' ' } as any,
            d.sac,
          ),
      ).rejects.toMatchObject({ status: 400 });
      expect(await leerSeguro(id)).toEqual(antes);
      expect(llamadas).toEqual([]);
    });
  });

  describe('Datos complementarios de un seguro certificado', () => {
    const corregir = (id: number, cuerpo: unknown) =>
      pedir('patch', `/seguros/datos-complementarios/${id}`, d.sac, cuerpo);
    const VEHICULO = {
      placasSeg: 'abc123',
      marcaSeg: 'MARCA',
      serieSeg: 'SERIE',
      colorSeg: 'ROJO',
      modeloSeg: '2026',
      motorSeg: 'MOTOR',
      nomChoferSeg: 'CHOFER',
      nomBeneficiarioDosSeg: 'SEGUNDO',
    };

    it.each([2, 3, 4, 5])(
      'carga en estatus %i: corrige vehículo, chofer y segundo beneficiario sin tocar lo demás ni llamar a Safelink',
      async (idEstatusSeg) => {
        const id = await crearSeguro({ idEstatusSeg });
        const antes = await leerSeguro(id);
        expect((await corregir(id, VEHICULO)).status).toBe(200);
        const despues = await leerSeguro(id);
        expect(despues).toEqual({ ...antes, ...VEHICULO, placasSeg: 'ABC123' });
        expect(llamadas).toEqual([]);
      },
    );

    it('rechaza campos que cambian la póliza o el cálculo, sin modificar nada', async () => {
      const id = await crearSeguro({ idEstatusSeg: 3 });
      const antes = await leerSeguro(id);
      for (const extra of [
        { costoMercanciaSeg: 1 },
        { idComoditySeg: 1 },
        { idTransportistaSeg: 1 },
        { fechaCoberturaSeg: '2026-01-01' },
        { idClienteSeg: d.b.cliente },
        { observacionSeg: 'X' },
        { isGpsSeg: true },
      ]) {
        expect(
          (await corregir(id, { placasSeg: 'NUEVA', ...extra })).status,
        ).toBe(400);
      }
      expect((await corregir(id, {})).status).toBe(400);
      expect(await leerSeguro(id)).toEqual(antes);
    });

    it('contenedor: solo el segundo beneficiario', async () => {
      const id = await crearSeguro({ idTipoSolicitudSeg: 18018 });
      expect((await corregir(id, { placasSeg: 'ABC' })).status).toBe(400);
      expect(
        (await corregir(id, { nomBeneficiarioDosSeg: 'otro' })).status,
      ).toBe(200);
      expect((await leerSeguro(id)).nomBeneficiarioDosSeg).toBe('OTRO');
    });
  });

  describe('SEG-06: el servidor determina los importes', () => {
    const calcular = (id: number, cuerpo: unknown, usuario = d.sac) =>
      pedir('patch', `/seguros/save-calculos/${id}`, usuario, cuerpo);

    it('carga: guarda cuota, IVA y total calculados por el servidor y pasa a CALCULADO', async () => {
      const id = await crearSeguro();
      expect(
        (await calcular(id, { cuotaCapturada: 0.1, totalClienteSeg: 1160 }))
          .status,
      ).toBe(200);
      expect(await leerSeguro(id)).toMatchObject({
        cuotaAsignadaClienteSeg: 0.1,
        isCuotaMinimaSeg: 0,
        subtotalClienteSeg: '1000.00',
        ivaTotalClienteSeg: '160.00',
        totalClienteSeg: '1160.00',
        idEstatusSeg: 3,
        ivaAsignadoSeg: 16,
      });
    });

    it('aplica el costo mínimo: empresa, después cliente y después distribuidor', async () => {
      const captura = (minimo: number) => ({
        cuotaCapturada: 0.0001,
        totalClienteSeg: minimo * 1.16,
      });
      const probar = async (minimo: number) => {
        const id = await crearSeguro();
        expect((await calcular(id, captura(minimo))).status).toBe(200);
        expect(await leerSeguro(id)).toMatchObject({
          isCuotaMinimaSeg: 1,
          subtotalClienteSeg: `${minimo}.00`,
        });
      };
      await probar(450);
      await bd.query(
        'UPDATE clientes SET costoMinimoSafelinkC=600 WHERE idCliente=?',
        [d.a.cliente],
      );
      await probar(600);
      await bd.query(
        'UPDATE distribuidores SET costoMinimoSafelinkD=500 WHERE idDistribuidor=?',
        [d.distribuidor],
      );
      await probar(500);
    });

    it('cobra el monitoreo satelital vigente', async () => {
      const id = await crearSeguro({ isMonitoreoSatelitalSeg: true });
      expect(
        (
          await calcular(id, {
            cuotaCapturada: 0.1,
            totalClienteSeg: 1508,
            costoMonitoreoSatelitalSeg: 299,
          })
        ).status,
      ).toBe(409);
      expect(
        (
          await calcular(id, {
            cuotaCapturada: 0.1,
            totalClienteSeg: 1508,
            costoMonitoreoSatelitalSeg: 300,
          })
        ).status,
      ).toBe(200);
      expect(await leerSeguro(id)).toMatchObject({
        subtotalClienteSeg: '1300.00',
        totalClienteSeg: '1508.00',
        costoMonitoreoSatelitalSeg: 300,
      });
    });

    it('contenedor: convierte con el tipo de cambio del seguro', async () => {
      const id = await crearSeguro({ idTipoSolicitudSeg: 18018 });
      expect(
        (
          await calcular(id, {
            costoContenedorCapturado: 50,
            idMonedaCapturada: 2,
            totalClienteSeg: 1160,
          })
        ).status,
      ).toBe(200);
      expect(await leerSeguro(id)).toMatchObject({
        subtotalClienteSeg: '1000.00',
        totalClienteSeg: '1160.00',
        idEstatusSeg: 3,
      });
    });

    it('rechaza importes o estatus enviados por el cliente, y un total que no corresponde', async () => {
      const id = await crearSeguro();
      const antes = await leerSeguro(id);
      for (const extra of [
        { idEstatusSeg: 5 },
        { subtotalClienteSeg: 1 },
        { ivaAsignadoSeg: 0 },
        { isCuotaMinimaSeg: true },
      ]) {
        expect(
          (
            await calcular(id, {
              cuotaCapturada: 0.1,
              totalClienteSeg: 1160,
              ...extra,
            })
          ).status,
        ).toBe(400);
      }
      expect(
        (await calcular(id, { cuotaCapturada: 0.1, totalClienteSeg: 1 }))
          .status,
      ).toBe(409);
      expect(
        (await calcular(id, { cuotaCapturada: -1, totalClienteSeg: 1 })).status,
      ).toBe(400);
      expect(await leerSeguro(id)).toEqual(antes);
    });

    it.each([
      [0, 0],
      [1, 0],
      [4, 0],
      [5, 0],
      [3, 8],
    ])(
      'no calcula en estatus %i con factura %i',
      async (idEstatusSeg, idFacturaSeg) => {
        const id = await crearSeguro({ idEstatusSeg, idFacturaSeg });
        expect(
          (await calcular(id, { cuotaCapturada: 0.1, totalClienteSeg: 1160 }))
            .status,
        ).toBe(409);
      },
    );

    it('permite recalcular mientras no se facture', async () => {
      const id = await crearSeguro({ idEstatusSeg: 3 });
      expect(
        (
          await calcular(id, {
            primaNetaCapturada: 2500,
            cuotaCapturada: 0.1,
            totalClienteSeg: 2900,
          })
        ).status,
      ).toBe(200);
      expect(await leerSeguro(id)).toMatchObject({
        cuotaAsignadaClienteSeg: 0.25,
        subtotalClienteSeg: '2500.00',
      });
    });

    it('liga la cotización solo si se respetó la cuota cotizada', async () => {
      const cotizacion = await crearRegistro(bd, 'cotizaciones', {
        idTipoCotizacionCot: 1,
        cuotaSeguroCot: 0.15,
        idUsuarioCot: d.sac,
      });
      const distinta = await crearSeguro();
      expect(
        (
          await calcular(distinta, {
            cuotaCapturada: 0.1,
            totalClienteSeg: 1160,
            idCotizacionSeg: cotizacion,
          })
        ).status,
      ).toBe(200);
      expect((await leerSeguro(distinta)).idCotizacionSeg).toBe(0);
      expect(
        (await leer('cotizaciones', 'idCotizacion', cotizacion)).idEstatusCot,
      ).toBe(1);

      const igual = await crearSeguro();
      //UN TOTAL EQUIVOCADO NO DEBE MARCAR LA COTIZACION COMO PROCESADA
      expect(
        (
          await calcular(igual, {
            cuotaCapturada: 0.15,
            totalClienteSeg: 1,
            idCotizacionSeg: cotizacion,
          })
        ).status,
      ).toBe(409);
      expect(
        (await leer('cotizaciones', 'idCotizacion', cotizacion)).idEstatusCot,
      ).toBe(1);

      expect(
        (
          await calcular(igual, {
            cuotaCapturada: 0.15,
            totalClienteSeg: 1740,
            idCotizacionSeg: cotizacion,
          })
        ).status,
      ).toBe(200);
      expect((await leerSeguro(igual)).idCotizacionSeg).toBe(cotizacion);
      expect(
        (await leer('cotizaciones', 'idCotizacion', cotizacion)).idEstatusCot,
      ).toBe(3);
    });

    it('VAL-05: una cotización integral aplicada a una carga se compara por la cuota', async () => {
      const cotizacion = await crearRegistro(bd, 'cotizaciones', {
        idTipoCotizacionCot: 3,
        cuotaSeguroCot: 0.15,
        costoContenedorSecoCot: 999,
        idUsuarioCot: d.sac,
      });
      const id = await crearSeguro();
      expect(
        (
          await calcular(id, {
            cuotaCapturada: 0.15,
            totalClienteSeg: 1740,
            idCotizacionSeg: cotizacion,
          })
        ).status,
      ).toBe(200);
      expect((await leerSeguro(id)).idCotizacionSeg).toBe(cotizacion);
      expect(
        (await leer('cotizaciones', 'idCotizacion', cotizacion)).idEstatusCot,
      ).toBe(3);
    });
  });

  describe('BD-12: folio de cotización', () => {
    const datosCotizacion = () => ({
      idTipoCotizacionCot: 1,
      idUsuarioCot: 0,
      nomClienteCot: 'CLIENTE PRUEBA',
      mercanciaCot: 'M',
      transporteCot: 'T',
      monedaCot: 'MXN',
      sumaAseguradaCot: 1000,
      estadoMercanciaCot: 'NUEVA',
      sobredimensionadaCot: 'NO',
      contactoCot: 'C',
      telefonoContactoCot: '5555555555',
      correoContactoCot: 'prueba@correo.com',
      cuotaSeguroCot: 0.15,
      costoSeguroCot: 150,
      ivaSeguroCot: 24,
      costoTotalSeguroCot: 174,
    });
    const cotizar = () =>
      pedir('post', '/cotizaciones', d.sac, datosCotizacion());

    it('la primera cotización (tabla vacía) se guarda y su folio sale de su id', async () => {
      await bd.query('DELETE FROM cotizaciones');
      const { status, body } = await cotizar();
      expect(status).toBe(201);
      expect(
        (await leer('cotizaciones', 'idCotizacion', body.idCotizacion))
          .folioCot,
      ).toBe(`COT-${String(body.idCotizacion).padStart(8, '0')}`);
    });

    it('VAL-04: el IVA se calcula con el configurado de la empresa, no con el que manda la pantalla', async () => {
      const [{ cuotaIvaE }] = await bd.query(
        'SELECT cuotaIvaE FROM empresa WHERE idEmpresa=?',
        [d.empresa],
      );
      await bd.query('UPDATE empresa SET cuotaIvaE=8 WHERE idEmpresa=?', [
        d.empresa,
      ]);
      try {
        const { status, body } = await cotizar();
        expect(status).toBe(201);
        expect(
          await leer('cotizaciones', 'idCotizacion', body.idCotizacion),
        ).toMatchObject({
          costoSeguroCot: '150.00',
          ivaSeguroCot: '12.00',
          costoTotalSeguroCot: '162.00',
        });

        const edicion = await pedir(
          'patch',
          `/cotizaciones/${body.idCotizacion}`,
          d.sac,
          {
            ...datosCotizacion(),
            idUsuarioCot: undefined,
            costoSeguroCot: 200,
            ivaSeguroCot: 32,
            costoTotalSeguroCot: 232,
          },
        );
        expect(edicion.status).toBe(200);
        expect(
          await leer('cotizaciones', 'idCotizacion', body.idCotizacion),
        ).toMatchObject({
          ivaSeguroCot: '16.00',
          costoTotalSeguroCot: '216.00',
        });
      } finally {
        await bd.query('UPDATE empresa SET cuotaIvaE=? WHERE idEmpresa=?', [
          cuotaIvaE,
          d.empresa,
        ]);
      }
    });

    it('dos altas al mismo tiempo reciben folios distintos', async () => {
      const respuestas = await Promise.all([cotizar(), cotizar(), cotizar()]);
      expect(respuestas.map((r) => r.status)).toEqual([201, 201, 201]);
      const folios = await Promise.all(
        respuestas.map(
          async (r) =>
            (await leer('cotizaciones', 'idCotizacion', r.body.idCotizacion))
              .folioCot,
        ),
      );
      expect(new Set(folios).size).toBe(3);
      respuestas.forEach((r, i) =>
        expect(folios[i]).toBe(
          `COT-${String(r.body.idCotizacion).padStart(8, '0')}`,
        ),
      );
    });
  });

  it('BD-05: si falla el domicilio predeterminado no queda el cliente', async () => {
    const guardar = EntityManager.prototype.save;
    const espia = jest
      .spyOn(EntityManager.prototype, 'save')
      .mockImplementation(function (this: EntityManager, ...args: any[]) {
        if (
          args.some(
            (a) => a === DomicilioCliente || a instanceof DomicilioCliente,
          )
        )
          return Promise.reject(new Error('Falla simulada del domicilio'));
        return (guardar as any).apply(this, args);
      });
    try {
      await expect(
        app.get(ClientesService).create(
          {
            idClienteBaseC: d.a.clienteBase,
            nomCliente: 'SIN DOMICILIO',
            rfcC: 'TRA010101AB1',
            idRegimenFiscalC: d.regimen,
            idFormaPagoC: d.formaPago,
            correoC: 'transaccion@ejemplo.com',
            codigoPostalC: '64000',
            idPaisC: d.pais,
            idEstadoC: d.estado,
            municipioC: 'M',
            coloniaC: 'C',
            calleC: 'C',
            numExteriorC: '1',
            numInteriorC: '',
            diasVencimientoC: 30,
            idUsuarioC: d.sac,
            isDefaultC: false,
            cuotaAsignadaC: 0.1,
            cuotaContenedorUnoC: 0,
            cuotaContenedorDosC: 0,
            costoContenedorSecoSafeC: 0,
            costoContenedorRefrigeradoSafeC: 0,
            costoContenedorIsotanqueSafeC: 0,
            costoMinimoSafelinkC: 0,
          } as any,
          d.sac,
        ),
      ).rejects.toThrow('Falla simulada del domicilio');
    } finally {
      espia.mockRestore();
    }
    expect(
      await bd.query('SELECT idCliente FROM clientes WHERE rfcC=?', [
        'TRA010101AB1',
      ]),
    ).toHaveLength(0);
  });

  describe('SEG-11: archivos del inicio', () => {
    const PNG = Buffer.from(
      '89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000d49444154789c6360000000000200015e2d2c0f0000000049454e44ae426082',
      'hex',
    );
    const archivosEnUploads = () =>
      fs.existsSync('./uploads') ? fs.readdirSync('./uploads') : [];
    const subir = (
      ruta: string,
      campo: string,
      contenido: Buffer,
      nombre: string,
      datos: Record<string, string>,
    ) => {
      let peticion = pedir('post', ruta, d.sac);
      for (const [clave, valor] of Object.entries(datos))
        peticion = peticion.field(clave, valor);
      return peticion.attach(campo, contenido, nombre);
    };

    it('rechaza un texto renombrado como imagen o PDF sin escribir nada en uploads', async () => {
      const antes = archivosEnUploads();
      expect(
        (
          await subir(
            '/home/img',
            'fileImagen',
            Buffer.from('no soy una imagen'),
            'falsa.png',
            { nomImagen: 'FALSA' },
          )
        ).status,
      ).toBe(409);
      expect(
        (
          await subir(
            '/home/pdf',
            'filePdf',
            Buffer.from('<html>no soy pdf</html>'),
            'falso.pdf',
            { nomPdf: 'FALSO' },
          )
        ).status,
      ).toBe(409);
      expect(
        (
          await subir('/home/img', 'fileImagen', PNG, 'imagen.txt', {
            nomImagen: 'TXT',
          })
        ).status,
      ).toBe(409);
      expect(archivosEnUploads()).toEqual(antes);
    });

    it('guarda una imagen válida con un nombre propio de la petición', async () => {
      const antes = new Set(archivosEnUploads());
      const respuestas = await Promise.all(
        [1, 2].map((n) =>
          subir('/home/img', 'fileImagen', PNG, `foto${n}.PNG`, {
            nomImagen: `FOTO ${n}`,
          }),
        ),
      );
      expect(respuestas.map((r) => r.status)).toEqual([201, 201]);
      const nuevos = archivosEnUploads().filter((f) => !antes.has(f));
      try {
        expect(nuevos).toHaveLength(2);
        nuevos.forEach((f) =>
          expect(f).toMatch(/^fileImagen-\d+-[0-9a-f-]{36}\.png$/),
        );
        const urls = (
          await bd.query(
            "SELECT urlImagen FROM home_imagen WHERE nomImagen LIKE 'FOTO %'",
          )
        )
          .map((f: any) => f.urlImagen)
          .sort();
        expect(urls).toEqual(nuevos.map((f) => `/uploads/${f}`).sort());
      } finally {
        nuevos.forEach((f) => fs.rmSync(`./uploads/${f}`, { force: true }));
      }
    });
  });

  describe('SEG-10: límite de intentos', () => {
    afterEach(() => limitadorIntentos.limpiarTodo());

    it('después de 10 fallos con el mismo correo responde 429; otro correo sigue respondiendo 401', async () => {
      const intentar = (correoU: string) =>
        pedir('post', '/auth/login', undefined, {
          correoU,
          passwordU: 'Incorrecta123*',
        });
      for (let i = 0; i < 10; i++)
        expect((await intentar('victima@ejemplo.com')).status).toBe(401);
      const bloqueado = await intentar('VICTIMA@ejemplo.com');
      expect(bloqueado.status).toBe(429);
      expect(bloqueado.body.message).toMatch(/Demasiados intentos/);
      expect((await intentar('otro@ejemplo.com')).status).toBe(401);
    });

    it('la recuperación de contraseña admite 20 peticiones por IP en 15 minutos', async () => {
      for (let i = 0; i < 20; i++)
        expect(
          (
            await pedir('post', '/usuarios/forgotPassword', undefined, {
              correoU: `nadie${i}@ejemplo.com`,
            })
          ).status,
        ).toBe(200);
      expect(
        (
          await pedir('post', '/usuarios/forgotPassword', undefined, {
            correoU: 'nadie@ejemplo.com',
          })
        ).status,
      ).toBe(429);
      expect(
        (
          await pedir('post', '/usuarios/reset-password/validar', undefined, {
            token: 'x',
          })
        ).status,
      ).toBe(429);
    });
  });

  describe('SEG-14: la sesión depende de la contraseña', () => {
    const tokenDe = async (idUsuario: number) => {
      const [usuario] = await bd.query(
        'SELECT idUsuario, nomUsuario, idPerfilU, passwordU FROM usuarios WHERE idUsuario=?',
        [idUsuario],
      );
      return app
        .get(JwtService, { strict: false })
        .sign(payloadSesion(usuario), {
          secret: process.env.SECRET_JWT,
          expiresIn: '1d',
        });
    };
    const me = (token: string) =>
      request(app.getHttpServer())
        .get('/api/auth/me')
        .set('Cookie', `tokenCookieUser=${token}`);

    it('un token deja de servir cuando cambia la contraseña', async () => {
      const token = await tokenDe(d.sac);
      expect((await me(token)).status).toBe(200);
      const [{ passwordU }] = await bd.query(
        'SELECT passwordU FROM usuarios WHERE idUsuario=?',
        [d.sac],
      );
      await bd.query('UPDATE usuarios SET passwordU=? WHERE idUsuario=?', [
        '$2b$10$otrohashdiferentexxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
        d.sac,
      ]);
      try {
        const respuesta = await me(token);
        expect(respuesta.status).toBe(401);
        expect(respuesta.body.message).toMatch(/contraseña cambió/);
      } finally {
        await bd.query('UPDATE usuarios SET passwordU=? WHERE idUsuario=?', [
          passwordU,
          d.sac,
        ]);
      }
    });

    it('al cambiar la propia contraseña, esa sesión recibe una cookie nueva y las demás se cierran', async () => {
      const usuario = (await bd.getRepository(Usuarios).save(
        bd.getRepository(Usuarios).create({
          nomUsuario: 'CAMBIA',
          correoU: 'cambia@ejemplo.com',
          passwordU: 'Actual123*',
          idPerfilU: 2,
          idEmpresaU: 0,
          idEstatusU: 1,
        } as any),
      )) as unknown as Usuarios;
      const otraSesion = await tokenDe(usuario.idUsuario);
      const respuesta = await request(app.getHttpServer())
        .patch('/api/usuarios/mi-contrasena')
        .set('Cookie', `tokenCookieUser=${otraSesion}`)
        .send({ passwordActual: 'Actual123*', passwordNueva: 'Nueva123*' });
      expect(respuesta.status).toBe(200);
      const cookie = String(respuesta.headers['set-cookie']).match(
        /tokenCookieUser=([^;]+)/,
      )?.[1];
      expect(cookie).toBeTruthy();
      expect((await me(cookie!)).status).toBe(200);
      expect((await me(otraSesion)).status).toBe(401);
    });
  });

  describe('SEG-22: detalles de autenticación', () => {
    afterEach(() => limitadorIntentos.limpiarTodo());
    const me = (token: string) =>
      request(app.getHttpServer())
        .get('/api/auth/me')
        .set('Cookie', `tokenCookieUser=${token}`);
    const firmar = (payload: object, opciones: object = {}) =>
      new JwtService({ secret: process.env.SECRET_JWT }).sign(payload, {
        expiresIn: '1h',
        ...opciones,
      });

    it('el token del inicio de sesión dice quién lo emitió y para qué es', async () => {
      await bd.getRepository(Usuarios).save(
        bd.getRepository(Usuarios).create({
          nomUsuario: 'EMISOR',
          correoU: 'emisor@ejemplo.com',
          passwordU: 'Emisor123*',
          idPerfilU: 2,
          idEmpresaU: 0,
          idEstatusU: 1,
        } as any),
      );
      const respuesta = await pedir('post', '/auth/login', undefined, {
        correoU: 'emisor@ejemplo.com',
        passwordU: 'Emisor123*',
      });
      expect(respuesta.status).toBe(200);
      const token = String(respuesta.headers['set-cookie']).match(
        /tokenCookieUser=([^;]+)/,
      )![1];
      expect(new JwtService().decode(token)).toMatchObject({
        iss: 'sac-api',
        aud: 'sac-sesion',
      });
      expect((await me(token)).status).toBe(200);
    });

    it('un token sin el emisor y destino de sesión, o con otros, no sirve como sesión', async () => {
      expect(
        (
          await me(
            firmar({ id: d.sac }, { issuer: 'otro', audience: 'sac-sesion' }),
          )
        ).status,
      ).toBe(401);
      expect(
        (
          await me(
            firmar(
              { id: d.sac },
              { issuer: 'sac-api', audience: 'recuperacion' },
            ),
          )
        ).status,
      ).toBe(401);
      expect((await me(firmar({ id: d.sac }))).status).toBe(401);
      expect(
        (
          await me(
            firmar(
              { id: d.sac },
              { issuer: 'sac-api', audience: 'sac-sesion' },
            ),
          )
        ).status,
      ).toBe(200);
    });

    it('un correo inexistente pasa por la misma comparación de contraseña que uno existente', async () => {
      //EL MISMO OBJETO DE MODULO QUE USA AuthService (require REGRESA LA COPIA EN CACHE)
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const bcrypt: typeof import('bcrypt') = require('bcrypt');
      const compare = jest.spyOn(bcrypt, 'compare');
      try {
        expect(
          (
            await pedir('post', '/auth/login', undefined, {
              correoU: 'noexiste@ejemplo.com',
              passwordU: 'Incorrecta123*',
            })
          ).status,
        ).toBe(401);
        expect(
          (
            await pedir('post', '/auth/login', undefined, {
              correoU: 'emisor@ejemplo.com',
              passwordU: 'Incorrecta123*',
            })
          ).status,
        ).toBe(401);
        expect(compare).toHaveBeenCalledTimes(2);
        expect(String(compare.mock.calls[0][1])).toMatch(/^\$2[aby]\$/);
      } finally {
        compare.mockRestore();
      }
    });

    it('la contraseña admite hasta 64 caracteres', async () => {
      const larga = `Aa1*${'x'.repeat(60)}`;
      const usuario = (await bd.getRepository(Usuarios).save(
        bd.getRepository(Usuarios).create({
          nomUsuario: 'LARGA',
          correoU: 'larga@ejemplo.com',
          passwordU: larga,
          idPerfilU: 2,
          idEmpresaU: 0,
          idEstatusU: 1,
        } as any),
      )) as unknown as Usuarios;
      expect(usuario.idUsuario).toBeGreaterThan(0);
      expect(
        (
          await pedir('post', '/auth/login', undefined, {
            correoU: 'larga@ejemplo.com',
            passwordU: larga,
          })
        ).status,
      ).toBe(200);
      expect(
        (
          await pedir('post', '/auth/login', undefined, {
            correoU: 'larga@ejemplo.com',
            passwordU: `${larga}x`,
          })
        ).status,
      ).toBe(400);
    });
  });

  describe('SEG-17: la cuenta nueva recibe un enlace para definir la contraseña', () => {
    let enlaces: { correo: string; enlace: string; horas: number }[] = [];
    let espia: jest.SpyInstance;
    beforeEach(() => {
      enlaces = [];
      espia = jest
        .spyOn(MailService.prototype, 'sendEnlaceCuentaNueva')
        .mockImplementation(
          async (correo: string, enlace: string, horas: number) => {
            enlaces.push({ correo, enlace, horas });
            return {} as any;
          },
        );
    });
    afterEach(() => {
      espia.mockRestore();
      limitadorIntentos.limpiarTodo();
    });

    const tokenDelEnlace = (enlace: string) =>
      decodeURIComponent(enlace.split('token=')[1]);
    const login = (correoU: string, passwordU: string) =>
      pedir('post', '/auth/login', undefined, { correoU, passwordU });
    const pendiente = async (correoU: string) => {
      const { body } = await pedir('get', '/usuarios', d.admin);
      return Number(
        body.find((u: any) => u.correoU === correoU)?.passwordPendienteU,
      );
    };
    const alta = (correoU: string, idPerfilU = 2) =>
      pedir('post', '/usuarios', d.admin, {
        nomUsuario: 'NUEVO',
        correoU,
        idPerfilU,
        idEmpresaU: 0,
      });

    it('el alta no recibe contraseña, manda el enlace de 72 horas y el usuario define la suya', async () => {
      expect(
        (
          await pedir('post', '/usuarios', d.admin, {
            nomUsuario: 'X',
            correoU: 'conpass@ejemplo.com',
            passwordU: 'Prueba123*',
            idPerfilU: 2,
            idEmpresaU: 0,
          })
        ).status,
      ).toBe(400);

      const respuesta = await alta('alta17@ejemplo.com');
      expect([respuesta.status, respuesta.body.correoEnviado]).toEqual([
        201,
        true,
      ]);
      expect(enlaces).toHaveLength(1);
      expect([enlaces[0].correo, enlaces[0].horas]).toEqual([
        'alta17@ejemplo.com',
        72,
      ]);
      const token = tokenDelEnlace(enlaces[0].enlace);
      expect(
        JSON.parse(Buffer.from(token.split('.')[1], 'base64url').toString())
          .exp - Math.floor(Date.now() / 1000),
      ).toBeGreaterThan(71 * 3600);

      const [{ passwordU }] = await bd.query(
        'SELECT passwordU FROM usuarios WHERE correoU=?',
        ['alta17@ejemplo.com'],
      );
      expect(passwordU).toMatch(/^PENDIENTE:/);
      expect((await login('alta17@ejemplo.com', 'Prueba123*')).status).toBe(
        401,
      );
      expect(await pendiente('alta17@ejemplo.com')).toBe(1);

      expect(
        (
          await pedir('post', '/usuarios/reset-password/validar', undefined, {
            token,
          })
        ).status,
      ).toBe(200);
      expect(
        (
          await pedir('post', '/usuarios/reset-password', undefined, {
            token,
            passwordU: 'Definida1*',
          })
        ).status,
      ).toBe(200);
      expect((await login('alta17@ejemplo.com', 'Definida1*')).status).toBe(
        200,
      );
      expect(await pendiente('alta17@ejemplo.com')).toBe(0);

      expect(
        (
          await pedir('post', '/usuarios/reset-password', undefined, {
            token,
            passwordU: 'Otra1234*',
          })
        ).status,
      ).toBe(400);
      const [{ idUsuario }] = await bd.query(
        'SELECT idUsuario FROM usuarios WHERE correoU=?',
        ['alta17@ejemplo.com'],
      );
      const reenvio = await pedir(
        'post',
        `/usuarios/${idUsuario}/reenviar-acceso`,
        d.admin,
      );
      expect(reenvio.status).toBe(409);
      expect(reenvio.body.message).toMatch(/ya definió su contraseña/);
    });

    it('el reenvío solo aplica a pendientes activos, invalida el enlace anterior y respeta los perfiles', async () => {
      await alta('reenvio17@ejemplo.com');
      await alta('admin17@ejemplo.com', 1);
      const [{ idUsuario }] = await bd.query(
        'SELECT idUsuario FROM usuarios WHERE correoU=?',
        ['reenvio17@ejemplo.com'],
      );
      const [{ idUsuario: idAdmin }] = await bd.query(
        'SELECT idUsuario FROM usuarios WHERE correoU=?',
        ['admin17@ejemplo.com'],
      );
      const anterior = tokenDelEnlace(enlaces[0].enlace);

      const reenvio = await pedir(
        'post',
        `/usuarios/${idUsuario}/reenviar-acceso`,
        d.sac,
      );
      expect(reenvio.status).toBe(200);
      expect(enlaces).toHaveLength(3);
      const nuevo = tokenDelEnlace(enlaces[2].enlace);
      expect(
        (
          await pedir('post', '/usuarios/reset-password/validar', undefined, {
            token: anterior,
          })
        ).status,
      ).toBe(400);
      expect(
        (
          await pedir('post', '/usuarios/reset-password/validar', undefined, {
            token: nuevo,
          })
        ).status,
      ).toBe(200);

      expect(
        (await pedir('post', `/usuarios/${idUsuario}/reenviar-acceso`, d.sac))
          .status,
      ).toBe(429);
      expect(
        (await pedir('post', `/usuarios/${idAdmin}/reenviar-acceso`, d.sac))
          .status,
      ).toBe(403);
      expect(
        (
          await pedir(
            'post',
            `/usuarios/${idAdmin}/reenviar-acceso`,
            d.a.idUsuario,
          )
        ).status,
      ).toBe(403);

      await bd.query('UPDATE usuarios SET idEstatusU=0 WHERE idUsuario=?', [
        idAdmin,
      ]);
      expect(
        (await pedir('post', `/usuarios/${idAdmin}/reenviar-acceso`, d.admin))
          .status,
      ).toBe(409);
      expect(enlaces).toHaveLength(3);
    });

    it('si el correo falla, el alta se conserva y avisa que se puede reenviar', async () => {
      espia.mockRejectedValueOnce(new Error('Resend rechazó'));
      const respuesta = await alta('falla17@ejemplo.com');
      expect([respuesta.status, respuesta.body.correoEnviado]).toEqual([
        201,
        false,
      ]);
      expect(respuesta.body.message).toMatch(/Reenvíalo/);
      expect(await pendiente('falla17@ejemplo.com')).toBe(1);
    });
  });

  it('BD-10 y BD-12: los scripts de fase 3 corren y el arranque no crea ni borra los índices manuales', async () => {
    const sentencias = (archivo: string) =>
      fs
        .readFileSync(`${__dirname}/../sql/fase3/${archivo}`, 'utf8')
        .replace(/--.*$/gm, '')
        .split(/;\s*(?:\n|$)/)
        .map((sentencia) => sentencia.trim())
        .filter(Boolean);
    const nombres = [
      'IDX_seguros_factura',
      'IDX_seguros_cliente',
      'IDX_seguros_guia',
      'IDX_seguros_usuario',
      'IDX_facturas_cliente_estatus',
      'IDX_facturas_pagos_factura',
      'IDX_facturas_pagos_complemento',
      'IDX_bitacora_fecha',
      'UQ_cotizaciones_folio',
      'IDX_codigo_postal_codigo',
    ];
    const existentes = async () =>
      (
        await bd.query(
          `SELECT DISTINCT INDEX_NAME AS nombre FROM information_schema.STATISTICS WHERE TABLE_SCHEMA = DATABASE() AND INDEX_NAME IN (?)`,
          [nombres],
        )
      )
        .map((fila: { nombre: string }) => fila.nombre)
        .sort();
    const pendientes = async () =>
      (await bd.driver.createSchemaBuilder().log()).upQueries
        .map((q) => q.query)
        .join('\n');

    //EL ARRANQUE (synchronize) NO LOS CREA
    expect(await existentes()).toEqual([]);
    for (const sentencia of [
      ...sentencias('01_diagnostico.sql'),
      ...sentencias('03_explain.sql'),
    ])
      await bd.query(sentencia);

    //CON FOLIOS REPETIDOS EL INDICE UNICO NO SE CREA (Y NO SE PIERDE NADA); LAS COTIZACIONES DE OTRAS PRUEBAS COMPARTEN FOLIO
    const folios: { idCotizacion: number; folioCot: string }[] = await bd.query(
      'SELECT idCotizacion, folioCot FROM cotizaciones',
    );
    if (new Set(folios.map((c) => c.folioCot)).size < folios.length) {
      await expect(
        bd.query(
          sentencias('02_indices.sql').find((q) =>
            q.includes('UQ_cotizaciones_folio'),
          )!,
        ),
      ).rejects.toThrow(/Duplicate entry/);
    }
    await bd.query(
      "UPDATE cotizaciones SET folioCot = CONCAT('F-', idCotizacion)",
    );

    try {
      for (const sentencia of sentencias('02_indices.sql'))
        await bd.query(sentencia);
      expect(await existentes()).toEqual([...nombres].sort());
      //Y SI YA EXISTEN, synchronize NO LOS BORRA NI LOS VUELVE A CREAR
      const sql = await pendientes();
      expect(nombres.filter((nombre) => sql.includes(nombre))).toEqual([]);

      //BD-12: UN FOLIO REPETIDO YA NO ENTRA
      const datos = { folioCot: 'COT-REPETIDO' };
      await crearRegistro(bd, 'cotizaciones', datos);
      await expect(crearRegistro(bd, 'cotizaciones', datos)).rejects.toThrow(
        /Duplicate entry/,
      );
    } finally {
      for (const nombre of await existentes()) {
        const [{ tabla }] = await bd.query(
          'SELECT DISTINCT TABLE_NAME AS tabla FROM information_schema.STATISTICS WHERE TABLE_SCHEMA = DATABASE() AND INDEX_NAME = ?',
          [nombre],
        );
        await bd.query(`DROP INDEX \`${nombre}\` ON \`${tabla}\``);
      }
      await bd.query(
        "DELETE FROM cotizaciones WHERE folioCot = 'COT-REPETIDO'",
      );
      for (const { idCotizacion, folioCot } of folios)
        await bd.query(
          'UPDATE cotizaciones SET folioCot = ? WHERE idCotizacion = ?',
          [folioCot, idCotizacion],
        );
    }
  });

  it('INF-04: el punto de salud responde sin sesión y avisa con 503 si la base no contesta', async () => {
    const sano = await request(app.getHttpServer()).get('/api/health');
    expect([sano.status, sano.body.estado, sano.body.baseDatos]).toEqual([
      200,
      'ok',
      'ok',
    ]);
    expect(sano.headers['cache-control']).toBe('no-store');

    const espia = jest
      .spyOn(DataSource.prototype, 'query')
      .mockRejectedValueOnce(new Error('sin conexión'));
    try {
      const caido = await request(app.getHttpServer()).get('/api/health');
      expect([caido.status, caido.body.estado, caido.body.baseDatos]).toEqual([
        503,
        'error',
        'sin respuesta',
      ]);
      expect(JSON.stringify(caido.body)).not.toMatch(/sin conexión/);
    } finally {
      espia.mockRestore();
    }
  });

  it('BD-06: marcar un domicilio como predeterminado no afecta a otros clientes', async () => {
    const domicilio = {
      idPaisDC: d.pais,
      idEstadoDC: d.estado,
      codigoPostalDC: '64000',
      municipioDC: 'M',
      coloniaDC: 'C',
      calleDC: 'C',
      numExteriorDC: '1',
      numInteriorDC: '1',
      diasVencimientoDC: 1,
    };
    const nuevo = await crearRegistro(bd, 'domicilio_cliente', {
      ...domicilio,
      idClienteDC: d.a.cliente,
      isDefaultDC: false,
    });
    const { status, body } = await pedir(
      'patch',
      `/domicilio-cliente/${nuevo}`,
      d.sac,
      { ...domicilio, idClienteDC: d.a.cliente, isDefaultDC: true },
    );
    expect([status, body.message]).toEqual([200, undefined]);

    const predeterminado = async (id: number) =>
      (await leer('domicilio_cliente', 'idDomicilioCliente', id)).isDefaultDC;
    expect(await predeterminado(nuevo)).toBe(1);
    expect(await predeterminado(d.a.domicilio)).toBe(0);
    expect(await predeterminado(d.b.domicilio)).toBe(1);
  });
});
