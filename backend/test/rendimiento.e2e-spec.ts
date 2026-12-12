import { NestExpressApplication } from '@nestjs/platform-express';
import { DataSource } from 'typeorm';
import {
  crearAplicacion,
  crearCliente,
  crearRegistro,
  DatosPrueba,
  sembrarDatos,
} from './utils/aplicacion';

//FASE 4: RENDIMIENTO (REN-01, REN-02) SIN CAMBIAR LAS OPCIONES QUE VE EL USUARIO
describe('Rendimiento', () => {
  let app: NestExpressApplication;
  let bd: DataSource;
  let pedir: ReturnType<typeof crearCliente>;
  let d: DatosPrueba;

  beforeAll(async () => {
    app = await crearAplicacion();
    bd = app.get(DataSource);
    d = await sembrarDatos(bd);
    pedir = crearCliente(app);
  });

  afterAll(() => app?.close());

  describe('REN-01: búsqueda de código postal', () => {
    beforeAll(async () => {
      const filas: string[][] = [];
      for (let i = 0; i < 150; i++)
        filas.push([
          '64' + String(i).padStart(3, '0'),
          'NUEVO LEON',
          'MONTERREY',
          `COLONIA ${i}`,
        ]);
      filas.push(['06400', 'CIUDAD DE MEXICO', 'CUAUHTEMOC', 'CENTRO']);
      await bd.query(
        'INSERT INTO codigo_postal (nomCodigoPostal, estadoCP, municipioCP, coloniaCP) VALUES ?',
        [filas],
      );
    });

    it('regresa solo los códigos que empiezan con lo escrito, ordenados y con menos de 20 KB', async () => {
      const respuesta = await pedir(
        'get',
        '/codigo-postal/buscar?q=6401',
        d.sac,
      );
      expect(respuesta.status).toBe(200);
      expect(
        respuesta.body.map(
          (c: { nomCodigoPostal: string }) => c.nomCodigoPostal,
        ),
      ).toEqual(Array.from({ length: 10 }, (_, i) => `6401${i}`));
      expect(respuesta.body[0]).toEqual({
        idCodigoPostal: expect.any(Number),
        nomCodigoPostal: '64010',
        estadoCP: 'NUEVO LEON',
        municipioCP: 'MONTERREY',
        coloniaCP: 'COLONIA 10',
      });

      const amplia = await pedir('get', '/codigo-postal/buscar?q=640', d.sac);
      expect(amplia.body).toHaveLength(100);
      expect(Buffer.byteLength(amplia.text)).toBeLessThan(20 * 1024);
      expect(
        amplia.body.every((c: { nomCodigoPostal: string }) =>
          c.nomCodigoPostal.startsWith('640'),
        ),
      ).toBe(true);
    });

    it('pide de 3 a 5 dígitos y requiere sesión', async () => {
      expect(
        (await pedir('get', '/codigo-postal/buscar?q=64', d.sac)).status,
      ).toBe(400);
      expect(
        (await pedir('get', "/codigo-postal/buscar?q=64%25'", d.sac)).status,
      ).toBe(400);
      expect((await pedir('get', '/codigo-postal/buscar?q=640')).status).toBe(
        401,
      );
    });
  });

  describe('REN-02: listados paginados', () => {
    type Fila = Record<string, unknown>;
    beforeAll(async () => {
      for (let i = 1; i <= 30; i++) {
        await crearRegistro(bd, 'seguros', {
          idTipoSolicitudSeg: 17980,
          idClienteBaseSeg: d.a.clienteBase,
          idBeneficiarioSeg: d.a.beneficiario,
          idClienteSeg: d.a.cliente,
          idUsuarioSeg: d.sac,
          idEstatusSeg: i % 3,
          numGuiaSeg: `PAG-${String(i).padStart(2, '0')}`,
          fechaAltaSeg: `2026-03-${String(i).padStart(2, '0')} 10:00:00`,
        });
      }
      await crearRegistro(bd, 'seguros', {
        idTipoSolicitudSeg: 18018,
        idUsuarioSeg: d.sac,
        idEstatusSeg: 1,
        numGuiaSeg: 'PAG-100%',
        numContenedorUnoSeg: 'CONT-PAG',
      });
    });

    it('seguros: regresa una página con total, columnas reducidas y el mismo orden que el listado completo', async () => {
      const r = await pedir(
        'get',
        '/seguros/listado?page=2&pageSize=10',
        d.sac,
      );
      expect(r.status).toBe(200);
      expect(r.body.meta).toEqual({ page: 2, pageSize: 10, total: 33 });
      expect(r.body.data).toHaveLength(10);
      const completo: Fila[] = (await pedir('get', '/seguros', d.sac)).body;
      expect(r.body.data.map((f: Fila) => f.idSeguro)).toEqual(
        completo.slice(10, 20).map((f) => f.idSeguro),
      );
      expect(r.body.data[0]).not.toHaveProperty('observacionSeg');
      expect(Buffer.byteLength(r.text)).toBeLessThan(
        Buffer.byteLength(JSON.stringify(completo.slice(10, 20))),
      );
    });

    it('seguros: filtra por texto, tipo, estatus y fechas como la pantalla; % se busca como texto', async () => {
      const total = async (consulta: string) =>
        (await pedir('get', `/seguros/listado?${consulta}`, d.sac)).body.meta
          .total;
      expect(await total('q=PAG-0')).toBe(9);
      expect(await total('q=%25')).toBe(1);
      expect(await total('tipo=contenedor')).toBe(1);
      expect(await total('tipo=carga&estatus=0')).toBe(10);
      expect(await total('estatus=-1&tipo=carga')).toBe(32);
      expect(await total('desde=2026-03-05&hasta=2026-03-07')).toBe(3);
    });

    it('seguros: el perfil 3 solo ve los suyos y los parámetros inválidos responden 400', async () => {
      const propios = await pedir('get', '/seguros/listado', d.a.idUsuario);
      expect(propios.body.data.map((f: Fila) => f.idSeguro)).toEqual([
        d.a.seguro,
      ]);
      for (const consulta of [
        'pageSize=101',
        'page=0',
        'tipo=otro',
        'desde=ayer',
        'columna=1',
      ]) {
        expect([
          consulta,
          (await pedir('get', `/seguros/listado?${consulta}`, d.sac)).status,
        ]).toEqual([consulta, 400]);
      }
      expect((await pedir('get', '/seguros/listado')).status).toBe(401);
    });

    it('v1 pone page, pageSize y total en meta junto al requestId', async () => {
      const r = await pedir('get', '/v1/seguros/listado?pageSize=5', d.sac);
      expect(r.body.meta).toMatchObject({
        page: 1,
        pageSize: 5,
        total: 33,
        requestId: r.headers['x-request-id'],
      });
      expect(r.body.data).toHaveLength(5);
    });

    it('facturas, cotizaciones y clientes: mismo alcance que sus listados actuales', async () => {
      const ids = async (ruta: string, usuario: number, campo: string) =>
        ((await pedir('get', ruta, usuario)).body.data as Fila[])
          .map((f) => f[campo])
          .sort();
      const comparar = async (
        ruta: string,
        anterior: string,
        usuario: number,
        campo: string,
      ) => {
        const actual = (await pedir('get', anterior, usuario)).body as Fila[];
        expect(await ids(`${ruta}?pageSize=100`, usuario, campo)).toEqual(
          actual.map((f) => f[campo]).sort(),
        );
      };
      await comparar('/facturas/listado', '/facturas', d.sac, 'idFactura');
      await comparar(
        '/facturas/listado',
        `/facturas/${d.a.idUsuario}`,
        d.a.idUsuario,
        'idFactura',
      );
      await comparar(
        '/cotizaciones/listado',
        '/cotizaciones',
        d.sac,
        'idCotizacion',
      );
      await comparar(
        '/cotizaciones/listado',
        `/cotizaciones/${d.a.idUsuario}`,
        d.a.idUsuario,
        'idCotizacion',
      );
      await comparar('/clientes/listado', '/clientes', d.sac, 'idCliente');
      await comparar(
        '/clientes/listado',
        `/clientes/${d.a.idUsuario}`,
        d.a.idUsuario,
        'idCliente',
      );
      expect(
        await ids('/clientes/listado?q=CLIENTE%20B', d.sac, 'idCliente'),
      ).toEqual([d.b.cliente]);
      expect(
        await ids(
          '/clientes/listado?q=CLIENTE%20B',
          d.a.idUsuario,
          'idCliente',
        ),
      ).toEqual([]);
    });

    it('clientes y cotizaciones: la fila trae el registro completo que usa la web para editar', async () => {
      const [cliente] = (
        await pedir('get', `/clientes/listado?q=CLIENTE%20A`, d.sac)
      ).body.data as Fila[];
      expect(cliente).toMatchObject({
        idCliente: d.a.cliente,
        nomRegimenFiscal: expect.anything(),
        cuotaAsignadaC: expect.anything(),
        idEstadoC: d.estado,
      });
      const [cotizacion] = (
        await pedir('get', '/cotizaciones/listado', d.a.idUsuario)
      ).body.data as Fila[];
      expect(cotizacion).toHaveProperty('telefonoContactoCot');
      expect(cotizacion).toHaveProperty('calcularContenedorSecoCot');
    });

    it('facturas: filtra por origen como la pantalla; los complementos de pago solo salen sin filtro', async () => {
      const libre = await crearRegistro(bd, 'facturas', {
        idClienteF: d.a.cliente,
        idTipoF: 1,
        origenF: 'LIBRE',
        idEstatusF: 1,
      });
      const deSeguros = await crearRegistro(bd, 'facturas', {
        idClienteF: d.a.cliente,
        idTipoF: 1,
        origenF: 'SEGUROS',
        idEstatusF: 1,
      });
      const complemento = await crearRegistro(bd, 'facturas', {
        idClienteF: d.a.cliente,
        idTipoF: 2,
        origenF: 'SEGUROS',
        idEstatusF: 3,
      });
      const ids = async (consulta: string) =>
        (
          (
            await pedir(
              'get',
              `/facturas/listado?pageSize=100&${consulta}`,
              d.sac,
            )
          ).body.data as Fila[]
        ).map((f) => f.idFactura);

      expect(await ids('origen=LIBRE')).toEqual([libre]);
      const seguros = await ids('origen=SEGUROS');
      expect(seguros).toContain(deSeguros);
      expect(seguros).not.toContain(libre);
      expect(seguros).not.toContain(complemento);
      expect(await ids('')).toEqual(
        expect.arrayContaining([libre, deSeguros, complemento]),
      );
      expect(
        (await pedir('get', '/facturas/listado?origen=otro', d.sac)).status,
      ).toBe(400);
    });

    it('cotizaciones: resumen por estatus con el mismo alcance que el listado', async () => {
      await crearRegistro(bd, 'cotizaciones', {
        idUsuarioCot: d.sac,
        idTipoCotizacionCot: 1,
        idEstatusCot: 2,
      });
      await crearRegistro(bd, 'cotizaciones', {
        idUsuarioCot: d.sac,
        idTipoCotizacionCot: 1,
        idEstatusCot: 3,
      });
      await crearRegistro(bd, 'cotizaciones', {
        idUsuarioCot: d.sac,
        idTipoCotizacionCot: 1,
        idEstatusCot: 0,
      });

      for (const usuario of [d.sac, d.a.idUsuario]) {
        const resumen = (
          await pedir('get', '/cotizaciones/resumen-estatus', usuario)
        ).body;
        const listado = (await pedir('get', '/cotizaciones/listado', usuario))
          .body.meta.total;
        expect(resumen.total).toBe(listado);
        expect(resumen.pendientes + resumen.enviadas + resumen.procesadas).toBe(
          resumen.total,
        );
      }
      expect(
        (await pedir('get', '/cotizaciones/resumen-estatus', d.a.idUsuario))
          .body,
      ).toEqual({ total: 1, pendientes: 1, enviadas: 0, procesadas: 0 });
      expect(
        (await pedir('get', '/cotizaciones/resumen-estatus', d.sac)).body,
      ).toMatchObject({ enviadas: 1, procesadas: 1 });
    });
  });
});
