import { NestExpressApplication } from '@nestjs/platform-express';
import { createServer, Server } from 'http';
import { AddressInfo } from 'net';
import { DataSource } from 'typeorm';
import {
  crearAplicacion,
  crearCliente,
  crearRegistro,
  DatosPrueba,
  sembrarDatos,
} from './utils/aplicacion';

//XML MINIMO QUE ENTIENDE parseCFDI (SERIE, FOLIO Y TIMBRE)
let folio = 0;
const xmlTimbrado = () => {
  folio++;
  return `<?xml version="1.0" encoding="UTF-8"?><cfdi:Comprobante Serie="A" Folio="${folio}" Fecha="2026-12-11T10:00:00" SubTotal="1" Total="1"><cfdi:Emisor Rfc="EMI010101AAA"/><cfdi:Receptor Rfc="REC010101AAA"/><cfdi:Complemento><tfd:TimbreFiscalDigital UUID="UUID-${folio}" FechaTimbrado="2026-12-11T10:00:00" SelloCFD="SELLO${folio}ABCDEFGH" SelloSAT="SAT" NoCertificadoSAT="1"/></cfdi:Complemento></cfdi:Comprobante>`;
};

describe('Facturación: timbrado, pagos y cancelación', () => {
  let app: NestExpressApplication;
  let bd: DataSource;
  let pedir: ReturnType<typeof crearCliente>;
  let d: DatosPrueba;
  let sicofi: Server;
  let llamadas: string[] = [];
  //RETRASO Y FALLA SIMULADOS DE SICOFI
  let retrasoMs = 0;
  let fallar = false;
  let catalogos: { clave: number; uso: number; motivo: number };
  const pendientes = new Set<NodeJS.Timeout>();

  beforeAll(async () => {
    process.env.TIEMPO_LIMITE_PROVEEDOR_MS = '1500';
    app = await crearAplicacion();
    bd = app.get(DataSource);
    d = await sembrarDatos(bd);
    pedir = crearCliente(app);

    sicofi = createServer((req, res) => {
      const ruta = req.url ?? '';
      req.resume();
      req.on('end', () => {
        const t = setTimeout(() => {
          pendientes.delete(t);
          if (res.destroyed) return;
          llamadas.push(ruta);
          if (fallar) {
            res.statusCode = 500;
            return res.end(
              JSON.stringify({ message: 'Error simulado de SICOFI' }),
            );
          }
          if (ruta.endsWith('/factura40')) return res.end(xmlTimbrado());
          if (ruta.endsWith('/pagos40'))
            return res.end(JSON.stringify({ xml: xmlTimbrado() }));
          if (ruta.endsWith('/cancela')) return res.end('ok');
          res.end('{}');
        }, retrasoMs);
        pendientes.add(t);
      });
    });
    await new Promise<void>((listo) => sicofi.listen(0, '127.0.0.1', listo));
    process.env.URL_SICOFI = `http://127.0.0.1:${(sicofi.address() as AddressInfo).port}`;

    //TOKEN DEL DIA YA GUARDADO: NO SE LLAMA AL LOGIN DE SICOFI
    const hoy = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/Mexico_City',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date());
    await crearRegistro(bd, 'proceso', {
      fechaProceso: hoy,
      tokenSicofi: 'token',
    });
    catalogos = {
      clave: await crearRegistro(bd, 'clave_producto_sat'),
      uso: await crearRegistro(bd, 'uso_cfdi'),
      motivo: await crearRegistro(bd, 'motivo_cancelacion', { codigoMC: '02' }),
    };
  });

  afterAll(async () => {
    pendientes.forEach(clearTimeout);
    sicofi?.closeAllConnections();
    sicofi?.close();
    await app?.close();
  });

  beforeEach(() => {
    llamadas = [];
    retrasoMs = 0;
    fallar = false;
  });

  const seguro = (datos: Record<string, unknown> = {}) =>
    crearRegistro(bd, 'seguros', {
      idTipoSolicitudSeg: 17980,
      idClienteBaseSeg: d.a.clienteBase,
      idBeneficiarioSeg: d.a.beneficiario,
      idClienteSeg: d.a.cliente,
      idDomicilioClienteSeg: d.a.domicilio,
      idUsuarioSeg: d.a.idUsuario,
      idEstatusSeg: 3,
      idFacturaSeg: 0,
      idEstadoOrigenCoberturaSeg: d.estado,
      idEstadoDestinoCoberturaSeg: d.estado,
      subtotalClienteSeg: 1000,
      ivaTotalClienteSeg: 160,
      totalClienteSeg: 1160,
      ...datos,
    });
  const factura = (datos: Record<string, unknown> = {}) =>
    crearRegistro(bd, 'facturas', {
      idTipoF: 1,
      idClienteF: d.a.cliente,
      origenF: 'LIBRE',
      metodoPagoF: 'PPD',
      uuidF: `U-${Math.random()}`,
      serieLocalF: 'A',
      folioLocalF: '1',
      subtotalF: 1000,
      ivaF: 160,
      totalF: 1160,
      abonadoF: 0,
      restaF: 1160,
      numParcialidadF: 0,
      idEstatusF: 2,
      ...datos,
    });
  const leer = async (tabla: string, llave: string, id: number) =>
    (await bd.query(`SELECT * FROM ${tabla} WHERE ${llave}=?`, [id]))[0];
  const timbrarSeguro = (idSeguroF: number) =>
    pedir('post', '/facturas/seguros', d.sac, {
      metodoPagoF: 'PPD',
      idFormaPagoF: d.formaPago,
      idClaveProductoF: catalogos.clave,
      idUsoCfdiF: catalogos.uso,
      idSeguroF,
      idClienteF: d.b.cliente,
    });
  const contar = async (sql: string, params: unknown[]) =>
    Number((await bd.query(sql, params))[0].total);

  describe('BD-03: no se timbra dos veces', () => {
    it('dos peticiones simultáneas por el mismo seguro: una timbra y la otra responde 409', async () => {
      const id = await seguro();
      retrasoMs = 400;
      const respuestas = await Promise.all([
        timbrarSeguro(id),
        timbrarSeguro(id),
      ]);
      expect(respuestas.map((r) => r.status).sort()).toEqual([201, 409]);
      expect(llamadas.filter((r) => r.endsWith('/factura40')).length).toBe(1);
      expect(
        await contar(
          'SELECT COUNT(*) AS total FROM facturas WHERE idTipoF=1 AND uuidF IS NOT NULL AND idClienteF=? AND totalF=1160 AND origenF=?',
          [d.a.cliente, 'SEGUROS'],
        ),
      ).toBe(1);
    });

    it('usa el cliente del seguro aunque la petición mande otro', async () => {
      const id = await seguro();
      expect((await timbrarSeguro(id)).status).toBe(201);
      const { idFacturaSeg, idEstatusSeg } = await leer(
        'seguros',
        'idSeguro',
        id,
      );
      expect(idEstatusSeg).toBe(4);
      expect(
        (await leer('facturas', 'idFactura', idFacturaSeg)).idClienteF,
      ).toBe(d.a.cliente);
    });

    it.each([
      [2, 0],
      [4, 0],
      [3, 99],
    ])(
      'no timbra un seguro en estatus %i con factura %i',
      async (idEstatusSeg, idFacturaSeg) => {
        const id = await seguro({ idEstatusSeg, idFacturaSeg });
        expect((await timbrarSeguro(id)).status).toBe(409);
        expect(llamadas).toEqual([]);
      },
    );

    it('timbrar una solicitud dos veces a la vez: solo una llega a SICOFI', async () => {
      const id = await seguro();
      expect(
        (await pedir('get', `/facturas/solicitar-factura?ids=${id}`, d.sac))
          .status,
      ).toBe(200);
      const { idFacturaSeg } = await leer('seguros', 'idSeguro', id);
      const cuerpo = {
        metodoPagoF: 'PUE',
        idFormaPagoF: d.formaPago,
        idClaveProductoF: catalogos.clave,
        idUsoCfdiF: catalogos.uso,
        idFactura: idFacturaSeg,
      };
      retrasoMs = 400;
      const respuestas = await Promise.all([
        pedir('post', '/facturas', d.sac, cuerpo),
        pedir('post', '/facturas', d.sac, cuerpo),
      ]);
      expect(respuestas.map((r) => r.status).sort()).toEqual([201, 409]);
      expect(llamadas.filter((r) => r.endsWith('/factura40')).length).toBe(1);
      expect(await leer('seguros', 'idSeguro', id)).toMatchObject({
        idEstatusSeg: 4,
        idFacturaSeg,
      });
    });
  });

  describe('Solicitud de factura', () => {
    const solicitar = (ids: number[]) =>
      pedir(
        'post',
        `/facturas/solicitar-factura?${ids.map((id) => `ids=${id}`).join('&')}`,
        d.sac,
      );

    it('suma los seguros y los liga a una sola solicitud', async () => {
      const ids = [await seguro(), await seguro()];
      expect((await solicitar([...ids, ids[0]])).status).toBe(200);
      const [uno, dos] = [
        await leer('seguros', 'idSeguro', ids[0]),
        await leer('seguros', 'idSeguro', ids[1]),
      ];
      expect(uno.idFacturaSeg).toBe(dos.idFacturaSeg);
      expect(
        await leer('facturas', 'idFactura', uno.idFacturaSeg),
      ).toMatchObject({
        totalF: '2320.00',
        idEstatusF: 1,
        idClienteF: d.a.cliente,
      });
    });

    it('rechaza seguros de distintos clientes, sin calcular o ya solicitados, sin crear nada', async () => {
      const antes = await contar('SELECT COUNT(*) AS total FROM facturas', []);
      const ajeno = await seguro({ idClienteSeg: d.b.cliente });
      expect((await solicitar([await seguro(), ajeno])).status).toBe(400);
      expect(
        (await solicitar([await seguro(), await seguro({ idEstatusSeg: 2 })]))
          .status,
      ).toBe(409);
      expect(
        (await solicitar([await seguro(), await seguro({ idFacturaSeg: 5 })]))
          .status,
      ).toBe(409);
      expect(await contar('SELECT COUNT(*) AS total FROM facturas', [])).toBe(
        antes,
      );
    });
  });

  describe('BD-04 y BD-05: pagos', () => {
    const complemento = (abonos: { idFactura: number; abonoNew: number }[]) =>
      pedir('post', '/facturas/complemento-pago', d.sac, abonos);

    it('cancelar un complemento deja el saldo con los pagos que siguen vigentes', async () => {
      const id = await factura();
      expect(
        (await complemento([{ idFactura: id, abonoNew: 500 }])).status,
      ).toBe(201);
      expect(
        (await complemento([{ idFactura: id, abonoNew: 300 }])).status,
      ).toBe(201);
      expect(await leer('facturas', 'idFactura', id)).toMatchObject({
        abonadoF: '800.00',
        restaF: '360.00',
        numParcialidadF: 2,
        idEstatusF: 2,
      });

      const [primero] = await bd.query(
        'SELECT idComplementoPagoFP FROM facturas_pagos WHERE idFacturaFP=? ORDER BY idFacturasPagos LIMIT 1',
        [id],
      );
      expect(
        (
          await pedir('post', '/facturas/cancelar', d.sac, {
            idFactura: primero.idComplementoPagoFP,
            idMotivoCancelacion: catalogos.motivo,
          })
        ).status,
      ).toBe(201);
      expect(await leer('facturas', 'idFactura', id)).toMatchObject({
        abonadoF: '300.00',
        restaF: '860.00',
        numParcialidadF: 1,
        idEstatusF: 2,
      });
      expect(
        (await leer('facturas', 'idFactura', primero.idComplementoPagoFP))
          .idEstatusF,
      ).toBe(0);
    });

    it('al cancelar el complemento que la liquidó, la factura y sus seguros regresan a pendiente', async () => {
      const id = await factura({ origenF: 'SEGUROS' });
      const idSeguro = await seguro({ idFacturaSeg: id, idEstatusSeg: 4 });
      expect(
        (await complemento([{ idFactura: id, abonoNew: 1160 }])).status,
      ).toBe(201);
      expect((await leer('seguros', 'idSeguro', idSeguro)).idEstatusSeg).toBe(
        5,
      );

      const [pago] = await bd.query(
        'SELECT idComplementoPagoFP FROM facturas_pagos WHERE idFacturaFP=?',
        [id],
      );
      expect(
        (
          await pedir('post', '/facturas/cancelar', d.sac, {
            idFactura: pago.idComplementoPagoFP,
            idMotivoCancelacion: catalogos.motivo,
          })
        ).status,
      ).toBe(201);
      expect(await leer('facturas', 'idFactura', id)).toMatchObject({
        abonadoF: '0.00',
        restaF: '1160.00',
        numParcialidadF: 0,
        idEstatusF: 2,
      });
      expect((await leer('seguros', 'idSeguro', idSeguro)).idEstatusSeg).toBe(
        4,
      );
    });

    it('rechaza facturas repetidas o PUE en un complemento, sin llamar a SICOFI', async () => {
      const id = await factura();
      expect(
        (
          await complemento([
            { idFactura: id, abonoNew: 1 },
            { idFactura: id, abonoNew: 1 },
          ])
        ).status,
      ).toBe(400);
      expect(
        (
          await complemento([
            { idFactura: await factura({ metodoPagoF: 'PUE' }), abonoNew: 1 },
          ])
        ).status,
      ).toBe(409);
      expect(llamadas).toEqual([]);
    });

    it('PUE: si una factura no se puede marcar, no se marca ninguna', async () => {
      const buena = await factura({ metodoPagoF: 'PUE' });
      const ppd = await factura({ metodoPagoF: 'PPD' });
      expect(
        (
          await pedir(
            'get',
            `/facturas/procesar-facturas-pue?ids=${buena}&ids=${ppd}`,
            d.sac,
          )
        ).status,
      ).toBe(409);
      expect((await leer('facturas', 'idFactura', buena)).idEstatusF).toBe(2);
      expect(
        await contar(
          'SELECT COUNT(*) AS total FROM facturas_pagos WHERE idFacturaFP=?',
          [buena],
        ),
      ).toBe(0);

      expect(
        (
          await pedir(
            'post',
            `/facturas/procesar-facturas-pue?ids=${buena}`,
            d.sac,
          )
        ).status,
      ).toBe(200);
      expect(await leer('facturas', 'idFactura', buena)).toMatchObject({
        idEstatusF: 3,
        restaF: '0.00',
      });
      expect(
        (
          await pedir(
            'post',
            `/facturas/procesar-facturas-pue?ids=${buena}`,
            d.sac,
          )
        ).status,
      ).toBe(409);
      expect(
        await contar(
          'SELECT COUNT(*) AS total FROM facturas_pagos WHERE idFacturaFP=?',
          [buena],
        ),
      ).toBe(1);
    });

    it('si SICOFI falla al timbrar el complemento no queda ningún pago registrado', async () => {
      const id = await factura();
      fallar = true;
      expect(
        (await complemento([{ idFactura: id, abonoNew: 100 }])).status,
      ).toBe(502);
      expect(await leer('facturas', 'idFactura', id)).toMatchObject({
        abonadoF: '0.00',
        restaF: '1160.00',
        numParcialidadF: 0,
      });
      expect(
        await contar(
          'SELECT COUNT(*) AS total FROM facturas_pagos WHERE idFacturaFP=?',
          [id],
        ),
      ).toBe(0);
    });
  });

  describe('VAL-02: arreglos recibidos por el API', () => {
    it.each([
      ['un id que no es número', [{ idFactura: 'x', abonoNew: 10 }]],
      ['un campo de más', [{ idFactura: 1, abonoNew: 10, idEstatusF: 3 }]],
      ['un abono que no es número', [{ idFactura: 1, abonoNew: 'diez' }]],
      ['algo que no es arreglo', { idFactura: 1, abonoNew: 10 }],
    ])(
      'complemento de pago con %s responde 400 y no llama a SICOFI',
      async (_caso, cuerpo) => {
        const respuesta = await pedir(
          'post',
          '/facturas/complemento-pago',
          d.sac,
          cuerpo,
        );
        expect(respuesta.status).toBe(400);
        expect(llamadas).toHaveLength(0);
      },
    );

    it('alta de contenedores con un elemento inválido responde 400', async () => {
      const respuesta = await pedir('post', '/seguros/contenedor', d.sac, [
        { idProveedorSeg: 'x', campoQueNoExiste: 1 },
      ]);
      expect(respuesta.status).toBe(400);
    });
  });

  describe('Cancelación', () => {
    it('no cancela una solicitud ni una factura ya cancelada', async () => {
      const cancelar = (idFactura: number) =>
        pedir('post', '/facturas/cancelar', d.sac, {
          idFactura,
          idMotivoCancelacion: catalogos.motivo,
        });
      expect(
        (await cancelar(await factura({ idEstatusF: 1, uuidF: null }))).status,
      ).toBe(409);
      const vigente = await factura();
      expect((await cancelar(vigente)).status).toBe(201);
      expect((await cancelar(vigente)).status).toBe(409);
      expect(llamadas.filter((r) => r.endsWith('/cancela')).length).toBe(1);
    });

    const cancelar = (idFactura: number) =>
      pedir('post', '/facturas/cancelar', d.sac, {
        idFactura,
        idMotivoCancelacion: catalogos.motivo,
      });

    it('una factura con complementos vigentes no se cancela; cancelados los complementos, sí', async () => {
      const id = await factura();
      expect(
        (
          await pedir('post', '/facturas/complemento-pago', d.sac, [
            { idFactura: id, abonoNew: 200 },
          ])
        ).status,
      ).toBe(201);
      llamadas = [];
      const respuesta = await cancelar(id);
      expect(respuesta.status).toBe(409);
      expect(respuesta.body.message).toMatch(
        /Cancela primero los complementos/,
      );
      expect(llamadas).toEqual([]);
      expect((await leer('facturas', 'idFactura', id)).idEstatusF).toBe(2);

      const [pago] = await bd.query(
        'SELECT idComplementoPagoFP FROM facturas_pagos WHERE idFacturaFP=?',
        [id],
      );
      expect((await cancelar(pago.idComplementoPagoFP)).status).toBe(201);
      expect((await cancelar(id)).status).toBe(201);
      expect((await leer('facturas', 'idFactura', id)).idEstatusF).toBe(0);
    });

    it('cancelar una PUE pagada borra su pago y libera sus seguros', async () => {
      const id = await factura({ metodoPagoF: 'PUE', origenF: 'SEGUROS' });
      const idSeguro = await seguro({ idFacturaSeg: id, idEstatusSeg: 4 });
      expect(
        (await pedir('get', `/facturas/procesar-facturas-pue?ids=${id}`, d.sac))
          .status,
      ).toBe(200);
      expect((await leer('seguros', 'idSeguro', idSeguro)).idEstatusSeg).toBe(
        5,
      );

      expect((await cancelar(id)).status).toBe(201);
      expect(
        await contar(
          'SELECT COUNT(*) AS total FROM facturas_pagos WHERE idFacturaFP=?',
          [id],
        ),
      ).toBe(0);
      expect(await leer('seguros', 'idSeguro', idSeguro)).toMatchObject({
        idEstatusSeg: 3,
        idFacturaSeg: 0,
      });
    });
  });

  describe('ERR-03: tiempo límite de SICOFI', () => {
    it('si SICOFI no responde a tiempo avisa que revisen antes de reintentar y no cambia el seguro', async () => {
      const id = await seguro();
      retrasoMs = 3000;
      const { status, body } = await timbrarSeguro(id);
      expect(status).toBe(504);
      expect(body.message).toContain('revisa antes de volver a intentarlo');
      expect(await leer('seguros', 'idSeguro', id)).toMatchObject({
        idEstatusSeg: 3,
        idFacturaSeg: 0,
      });
    });
  });
});
