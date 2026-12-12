import { RequestMethod } from '@nestjs/common';
import { METHOD_METADATA, PATH_METADATA } from '@nestjs/common/constants';
import { ModulesContainer } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { DataSource } from 'typeorm';
import {
  crearAplicacion,
  crearCliente,
  DatosPrueba,
  Metodo,
  sembrarDatos,
} from './utils/aplicacion';

//MATRIZ DE ACCESO: PERFILES 1 Y 2 (PERSONAL), PERFIL 3 (CLIENTE) Y SIN SESION.
//LOS IDS INEXISTENTES Y LOS CUERPOS VACIOS EVITAN QUE LAS PETICIONES PERMITIDAS MODIFIQUEN DATOS
const X = 999999;

const RUTAS_PUBLICAS = [
  'POST /auth/login',
  'POST /auth/logout',
  'GET /auth/logout',
  'POST /usuarios/forgotPassword',
  'POST /usuarios/reset-password/validar',
  'POST /usuarios/reset-password',
  //INF-04: PUNTO DE SALUD PARA EL MONITOREO (SIN DATOS INTERNOS)
  'GET /health',
];

describe('Matriz de acceso', () => {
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

  const estatus = async (
    metodo: Metodo,
    ruta: string,
    idUsuario?: number,
    cuerpo?: unknown,
  ) => (await pedir(metodo, ruta, idUsuario, cuerpo)).status;

  describe('Sin sesión', () => {
    it('todas las rutas responden 401, salvo las públicas', async () => {
      const abiertas: string[] = [];
      let revisadas = 0;

      for (const modulo of app.get(ModulesContainer).values()) {
        for (const { metatype } of modulo.controllers.values()) {
          if (!metatype) continue;
          const base = Reflect.getMetadata(PATH_METADATA, metatype);
          for (const nombre of Object.getOwnPropertyNames(metatype.prototype)) {
            const manejador = metatype.prototype[nombre];
            const verbo = Reflect.getMetadata(METHOD_METADATA, manejador);
            if (verbo === undefined) continue;
            const ruta =
              `/${base}/${Reflect.getMetadata(PATH_METADATA, manejador)}`
                .replace(/\/+/g, '/')
                .replace(/(.)\/$/, '$1');
            const clave = `${RequestMethod[verbo]} ${ruta}`;
            if (RUTAS_PUBLICAS.includes(clave)) continue;
            revisadas++;
            const codigo = await estatus(
              RequestMethod[verbo].toLowerCase() as Metodo,
              ruta.replace(/:\w+/g, '1'),
            );
            if (codigo !== 401) abiertas.push(`${clave} -> ${codigo}`);
            //ARQ-01: LA MISMA RUTA EN /api/v1 TIENE LA MISMA PROTECCION
            const codigoV1 = await estatus(
              RequestMethod[verbo].toLowerCase() as Metodo,
              `/v1${ruta.replace(/:\w+/g, '1')}`,
            );
            if (codigoV1 !== 401)
              abiertas.push(
                `${RequestMethod[verbo]} /v1${ruta} -> ${codigoV1}`,
              );
          }
        }
      }

      expect(revisadas).toBeGreaterThan(150);
      expect(abiertas).toEqual([]);
    });
  });

  //RUTAS QUE SOLO USA EL PERSONAL: EL PERFIL 3 RECIBE 403 Y LOS PERFILES 1 Y 2 CONSERVAN SU ACCESO
  describe('Solo personal de SAC', () => {
    const catalogos = [
      'asegurados',
      'cliente-base',
      'comisionistas',
      'distribuidores',
      'empaques',
      'linea-transporte',
      'transportistas',
      'traslados',
      'vehiculos',
    ];

    const rutas: [Metodo, string][] = [
      ['get', '/usuarios'],
      ['get', '/seguros'],
      ['get', '/facturas'],
      ['get', '/cotizaciones'],
      ['get', '/cotizaciones/activas-mercancia'],
      ['get', '/cotizaciones/activas-contenedor'],
      ['get', '/clientes'],
      ['get', '/beneficiarios'],
      ['get', '/dashboard/datos-mensuales-pagos-reales'],
      ['get', `/clientes/bloqueo/${X}`],
      ['get', `/beneficiarios/deducible-safelink/${X}`],
      ['patch', `/clientes/bloqueo/${X}`],
      ['patch', `/beneficiarios/deducible-safelink/${X}`],
      ['patch', `/empresa/${X}`],
      ['post', '/home/img'],
      ['post', '/home/pdf'],
      ['delete', `/home/img/${X}`],
      ['delete', `/home/pdf/${X}`],
      ['post', '/facturas'],
      ['post', '/facturas/seguros'],
      ['post', '/facturas/cancelar'],
      ['post', '/facturas/complemento-pago'],
      ['get', `/facturas/procesar-facturas-pue?ids=${X}`],
      ['post', `/facturas/procesar-facturas-pue?ids=${X}`],
      ['delete', `/facturas/eliminar/${X}`],
      ['patch', `/seguros/${X}`],
      ['patch', `/seguros/certificar/${X}`],
      ['patch', `/seguros/save-calculos/${X}`],
      ['get', `/seguros/send-safelink/${X}`],
      ['post', `/seguros/send-safelink/${X}`],
      ['delete', `/seguros/${X}`],
      ['patch', `/seguros/datos-complementarios/${X}`],
      ['get', `/facturas/solicitar-factura?ids=${X}`],
      ['post', `/facturas/solicitar-factura?ids=${X}`],
      ['post', '/distribuidor-cliente'],
      ['delete', `/distribuidor-cliente/${X}`],
      ['post', '/comisionista-cliente'],
      ['delete', `/comisionista-cliente/${X}`],
      ...catalogos.flatMap((c): [Metodo, string][] => [
        ['post', `/${c}`],
        ['patch', `/${c}/${X}`],
        ['delete', `/${c}/${X}`],
      ]),
    ];

    it.each(rutas)('%s %s', async (metodo, ruta) => {
      const cuerpo = metodo === 'get' || metodo === 'delete' ? undefined : {};
      expect(await estatus(metodo, ruta, d.a.idUsuario, cuerpo)).toBe(403);
      for (const id of [d.admin, d.sac]) {
        const codigo = await estatus(metodo, ruta, id, cuerpo);
        expect([401, 403]).not.toContain(codigo);
        expect(codigo).toBeLessThan(500);
      }
    });

    it('ninguna consulta del dashboard responde al perfil 3', async () => {
      const { DashboardController } = await import(
        'src/dashboard/dashboard.controller'
      );
      const rutas = Object.getOwnPropertyNames(DashboardController.prototype)
        .filter((n) => n !== 'constructor')
        .map((n) =>
          Reflect.getMetadata(PATH_METADATA, DashboardController.prototype[n]),
        )
        .filter((r) => typeof r === 'string');
      expect(rutas.length).toBeGreaterThan(5);
      for (const ruta of rutas) {
        expect([
          ruta,
          await estatus('get', `/dashboard/${ruta}`, d.a.idUsuario),
        ]).toEqual([ruta, 403]);
      }
    });

    it('las facturas, seguros y cancelaciones propios tampoco se pueden operar con el perfil 3', async () => {
      expect(
        await estatus('post', '/facturas/cancelar', d.a.idUsuario, {
          idFactura: d.a.factura,
        }),
      ).toBe(403);
      expect(
        await estatus(
          'delete',
          `/facturas/eliminar/${d.a.factura}`,
          d.a.idUsuario,
        ),
      ).toBe(403);
      expect(
        await estatus('delete', `/seguros/${d.a.seguro}`, d.a.idUsuario),
      ).toBe(403);
      expect(
        await estatus(
          'patch',
          `/seguros/save-calculos/${d.a.seguro}`,
          d.a.idUsuario,
          {},
        ),
      ).toBe(403);
      expect(
        await estatus(
          'patch',
          `/seguros/datos-complementarios/${d.a.seguro}`,
          d.a.idUsuario,
          { placasSeg: 'X' },
        ),
      ).toBe(403);
      expect(
        await estatus(
          'get',
          `/facturas/solicitar-factura?ids=${d.a.seguro}`,
          d.a.idUsuario,
        ),
      ).toBe(403);
      expect(
        await estatus(
          'post',
          `/facturas/solicitar-factura?ids=${d.a.seguro}`,
          d.a.idUsuario,
        ),
      ).toBe(403);
      expect(
        await estatus(
          'patch',
          `/seguros/monitoreo-satelital/${d.a.seguro}`,
          d.a.idUsuario,
        ),
      ).toBe(403);
    });

    it('el perfil 3 no agrega ni quita distribuidores, ni siquiera en sus clientes (fijan el costo mínimo)', async () => {
      expect(
        await estatus('post', '/distribuidor-cliente', d.a.idUsuario, {
          idClienteDC: d.a.cliente,
          idDistribuidorDC: d.distribuidor,
        }),
      ).toBe(403);
      expect(
        await estatus(
          'delete',
          `/distribuidor-cliente/${d.a.distribuidorCliente}`,
          d.a.idUsuario,
        ),
      ).toBe(403);
      const [{ total }] = await bd.query(
        'SELECT COUNT(*) AS total FROM distribuidor_cliente WHERE idClienteDC=?',
        [d.a.cliente],
      );
      expect(Number(total)).toBe(1);
    });

    it('el perfil 3 no agrega ni quita comisionistas, ni siquiera en sus clientes (definen a quién paga comisión SAC)', async () => {
      expect(
        await estatus('post', '/comisionista-cliente', d.a.idUsuario, {
          idClienteCC: d.a.cliente,
          idComisionistaCC: d.comisionista,
        }),
      ).toBe(403);
      expect(
        await estatus(
          'delete',
          `/comisionista-cliente/${d.a.comisionistaCliente}`,
          d.a.idUsuario,
        ),
      ).toBe(403);
      const [{ total }] = await bd.query(
        'SELECT COUNT(*) AS total FROM comisionista_cliente WHERE idClienteCC=?',
        [d.a.cliente],
      );
      expect(Number(total)).toBe(1);
    });
  });

  //EL PERFIL 3 CONSERVA LO SUYO Y NO ALCANZA LO DE OTRO CLIENTE
  describe('Perfil 3: solo lo propio', () => {
    it('la lista de clientes y beneficiarios sale de la sesión, no del id de la URL', async () => {
      for (const ruta of ['clientes', 'beneficiarios']) {
        for (const id of [d.a.idUsuario, d.b.idUsuario, d.admin]) {
          const { status, body } = await pedir(
            'get',
            `/${ruta}/${id}`,
            d.a.idUsuario,
          );
          expect(status).toBe(200);
          expect(body.length).toBe(1);
          expect(JSON.stringify(body)).not.toContain('BASE B');
        }
      }
    });

    it('el personal sigue consultando los clientes de otro usuario', async () => {
      const { body } = await pedir('get', `/clientes/${d.b.idUsuario}`, d.sac);
      expect(body.map((c) => c.nomCliente)).toEqual(['CLIENTE B']);
    });

    const casos: [
      string,
      Metodo,
      (g: DatosPrueba['a']) => string,
      ((g: DatosPrueba['a']) => unknown)?,
    ][] = [
      ['detalle del cliente', 'get', (g) => `/clientes/detalles/${g.cliente}`],
      [
        'clientes del cliente base',
        'get',
        (g) => `/clientes/seguros/${g.clienteBase}`,
      ],
      [
        'domicilios del cliente',
        'get',
        (g) => `/domicilio-cliente/${g.cliente}`,
      ],
      [
        'comisionistas del cliente',
        'get',
        (g) => `/comisionista-cliente/${g.cliente}`,
      ],
      [
        'distribuidores del cliente',
        'get',
        (g) => `/distribuidor-cliente/${g.cliente}`,
      ],
      [
        'detalle de la factura',
        'get',
        (g) => `/facturas/detalles/${g.factura}`,
      ],
      ['detalle del seguro', 'get', (g) => `/seguros/detalles/${g.seguro}`],
      ['fijar seguro', 'get', (g) => `/seguros/fijar/${g.seguro}`],
      ['fijar seguro (PATCH)', 'patch', (g) => `/seguros/fijar/${g.seguro}`],
      ['fijar factura (PATCH)', 'patch', (g) => `/facturas/fijar/${g.factura}`],
      [
        'editar cliente',
        'patch',
        (g) => `/clientes/${g.cliente}`,
        (g) => ({ municipioC: `M${g.cliente}` }),
      ],
      [
        'editar domicilio',
        'patch',
        (g) => `/domicilio-cliente/${g.domicilio}`,
        () => ({ municipioDC: 'NUEVO' }),
      ],
      [
        'editar beneficiario',
        'patch',
        (g) => `/beneficiarios/${g.beneficiario}`,
        () => ({ idUsuarioB: 'X' }),
      ],
      [
        'alta de domicilio',
        'post',
        () => '/domicilio-cliente',
        (g) => ({ idClienteDC: g.cliente }),
      ],
      [
        'eliminar domicilio',
        'delete',
        (g) => `/domicilio-cliente/${g.domicilio}`,
      ],
    ];

    it.each(casos.map((caso) => ({ nombre: caso[0], caso })))(
      '$nombre',
      async ({ caso: [, metodo, ruta, cuerpo] }) => {
        expect(
          await estatus(metodo, ruta(d.b), d.a.idUsuario, cuerpo?.(d.b)),
        ).toBe(403);
        const propio = await estatus(
          metodo,
          ruta(d.a),
          d.a.idUsuario,
          cuerpo?.(d.a),
        );
        expect([401, 403]).not.toContain(propio);
        expect(propio).toBeLessThan(500);
      },
    );

    it('no puede eliminar clientes ni beneficiarios ajenos', async () => {
      expect(
        await estatus('delete', `/clientes/${d.b.cliente}`, d.a.idUsuario),
      ).toBe(403);
      expect(
        await estatus(
          'delete',
          `/beneficiarios/${d.b.beneficiario}`,
          d.a.idUsuario,
        ),
      ).toBe(403);
    });

    describe('cuotas y costos del cliente: el perfil 3 solo los consulta', () => {
      const PRECIOS = {
        cuotaAsignadaC: 0.5,
        cuotaContenedorUnoC: 0.5,
        cuotaContenedorDosC: 0.5,
        costoContenedorSecoSafeC: 1,
        costoContenedorRefrigeradoSafeC: 1,
        costoContenedorIsotanqueSafeC: 1,
        costoMinimoSafelinkC: 1,
      };
      const ficha = (rfcC: string, idClienteBaseC: number) => ({
        idClienteBaseC,
        nomCliente: 'CLIENTE NUEVO',
        rfcC,
        idRegimenFiscalC: d.regimen,
        idFormaPagoC: d.formaPago,
        correoC: 'nuevo@ejemplo.com',
        codigoPostalC: '64000',
        idPaisC: d.pais,
        idEstadoC: d.estado,
        municipioC: 'MUNICIPIO',
        coloniaC: 'COLONIA',
        calleC: 'CALLE',
        numExteriorC: '1',
        numInteriorC: '',
        diasVencimientoC: 30,
        ...PRECIOS,
      });
      const precios = async (idCliente: number) => {
        const [fila] = await bd.query(
          `SELECT ${Object.keys(PRECIOS).join(',')}, municipioC FROM clientes WHERE idCliente=?`,
          [idCliente],
        );
        return fila;
      };

      it('al editar su cliente conserva las cuotas y costos guardados', async () => {
        await bd.query(
          `UPDATE clientes SET ${Object.keys(PRECIOS)
            .map((c) => `${c}=0.2`)
            .join(',')} WHERE idCliente=?`,
          [d.a.cliente],
        );
        expect(
          await estatus('patch', `/clientes/${d.a.cliente}`, d.a.idUsuario, {
            ...ficha('AED010101AB1', d.a.clienteBase),
            municipioC: 'EDITADO',
          }),
        ).toBe(200);
        const fila = await precios(d.a.cliente);
        expect(fila.municipioC).toBe('EDITADO');
        for (const campo of Object.keys(PRECIOS))
          expect([campo, Number(fila[campo])]).toEqual([campo, 0.2]);
      });

      it('al dar de alta un cliente las cuotas y costos quedan en 0 para que SAC los defina', async () => {
        expect(
          await estatus('post', '/clientes', d.a.idUsuario, {
            ...ficha('ALT010101AB1', d.a.clienteBase),
            idUsuarioC: d.a.idUsuario,
            isDefaultC: false,
          }),
        ).toBe(201);
        const [{ idCliente }] = await bd.query(
          `SELECT idCliente FROM clientes WHERE rfcC='ALT010101AB1'`,
        );
        const fila = await precios(idCliente);
        for (const campo of Object.keys(PRECIOS))
          expect([campo, Number(fila[campo])]).toEqual([campo, 0]);
      });

      it('el personal sí los modifica', async () => {
        expect(
          await estatus(
            'patch',
            `/clientes/${d.b.cliente}`,
            d.sac,
            ficha('BED010101AB1', d.b.clienteBase),
          ),
        ).toBe(200);
        const fila = await precios(d.b.cliente);
        for (const [campo, valor] of Object.entries(PRECIOS))
          expect([campo, Number(fila[campo])]).toEqual([campo, valor]);
      });
    });

    it('no puede mover un domicilio propio a un cliente ajeno', async () => {
      expect(
        await estatus(
          'patch',
          `/domicilio-cliente/${d.a.domicilio}`,
          d.a.idUsuario,
          { idClienteDC: d.b.cliente },
        ),
      ).toBe(403);
    });

    it('las solicitudes de seguro solo aceptan cliente, domicilio, beneficiario y cliente base propios', async () => {
      const solicitud = (g: DatosPrueba['a']) => ({
        idClienteSeg: g.cliente,
        idDomicilioClienteSeg: g.domicilio,
        idBeneficiarioSeg: g.beneficiario,
        idClienteBaseSeg: g.clienteBase,
      });
      const propia = solicitud(d.a);

      for (const campo of Object.keys(propia)) {
        const mezclada = { ...propia, [campo]: solicitud(d.b)[campo] };
        expect([
          campo,
          await estatus('post', '/seguros/carga', d.a.idUsuario, mezclada),
        ]).toEqual([campo, 403]);
        expect([
          campo,
          await estatus('post', '/seguros/contenedor', d.a.idUsuario, [
            propia,
            mezclada,
          ]),
        ]).toEqual([campo, 403]);
      }

      expect([401, 403]).not.toContain(
        await estatus('post', '/seguros/carga', d.a.idUsuario, propia),
      );
    });

    it('conserva los catálogos que necesita para capturar', async () => {
      for (const ruta of [
        'paises',
        'comisionistas',
        'distribuidores',
        'asegurados',
        'transportistas',
        'vehiculos',
        'empaques',
        'cliente-base',
        'home/img',
        'home/pdf',
      ]) {
        expect([ruta, await estatus('get', `/${ruta}`, d.a.idUsuario)]).toEqual(
          [ruta, 200],
        );
      }
      for (const ruta of ['seguros', 'facturas', 'cotizaciones']) {
        expect([
          ruta,
          await estatus('get', `/${ruta}/${d.a.idUsuario}`, d.a.idUsuario),
        ]).toEqual([ruta, 200]);
      }
    });
  });

  describe('Usuarios: nadie sube de privilegios', () => {
    it('no existe el registro de usuarios fuera del módulo de usuarios', async () => {
      const cuerpo = {
        nomUsuario: 'INTRUSO',
        correoU: 'intruso@ejemplo.com',
        passwordU: 'Prueba123*',
        idPerfilU: 1,
        idEmpresaU: 0,
      };
      expect(
        await estatus('post', '/auth/register', d.a.idUsuario, cuerpo),
      ).toBe(404);
      const [{ total }] = await bd.query(
        `SELECT COUNT(*) AS total FROM usuarios WHERE correoU='intruso@ejemplo.com'`,
      );
      expect(Number(total)).toBe(0);
    });

    it('ya no existe la consulta de proceso (exponía la contraseña de SICOFI)', async () => {
      expect(await estatus('get', '/proceso/1', d.a.idUsuario)).toBe(404);
    });

    it('el personal SAC no puede crear, editar, desactivar ni nombrar administradores', async () => {
      const nuevo = {
        nomUsuario: 'NUEVO',
        correoU: 'nuevo@ejemplo.com',
        idPerfilU: 1,
        idEmpresaU: 0,
      };
      expect(await estatus('post', '/usuarios', d.sac, nuevo)).toBe(403);
      expect(
        await estatus('patch', `/usuarios/${d.otroAdmin}`, d.sac, {
          passwordU: 'Robada123*',
        }),
      ).toBe(403);
      expect(await estatus('delete', `/usuarios/${d.otroAdmin}`, d.sac)).toBe(
        403,
      );
      expect(
        await estatus('patch', `/usuarios/${d.sac}`, d.sac, { idPerfilU: 1 }),
      ).toBe(403);
      expect(
        await estatus('patch', `/usuarios/${d.b.idUsuario}`, d.sac, {
          idPerfilU: 1,
        }),
      ).toBe(403);
    });

    it('el personal SAC sigue administrando usuarios de personal y de clientes', async () => {
      expect(
        await estatus('patch', `/usuarios/${d.b.idUsuario}`, d.sac, {
          nomUsuario: 'CAMBIADO',
          idPerfilU: 3,
        }),
      ).toBe(200);
      expect(
        await estatus('patch', `/usuarios/${d.sac}`, d.sac, {
          nomUsuario: 'SAC',
          idPerfilU: 2,
        }),
      ).toBe(200);
    });

    it('el administrador edita a otro administrador, pero nadie cambia su propio perfil', async () => {
      expect(
        await estatus('patch', `/usuarios/${d.otroAdmin}`, d.admin, {
          nomUsuario: 'ADMIN DOS',
          idPerfilU: 1,
        }),
      ).toBe(200);
      expect(
        await estatus('patch', `/usuarios/${d.admin}`, d.admin, {
          idPerfilU: 2,
        }),
      ).toBe(403);
    });
  });
});
