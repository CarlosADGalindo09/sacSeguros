import { NestExpressApplication } from '@nestjs/platform-express';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import * as request from 'supertest';
import { DataSource } from 'typeorm';
import { AppModule } from 'src/app.module';
import { configurarAplicacion } from 'src/api/configurar-aplicacion';
import { PerfilesService } from 'src/perfiles/perfiles.service';

export const crearAplicacion = async () => {
  const modulo = await Test.createTestingModule({
    imports: [AppModule],
  }).compile();
  const app = modulo.createNestApplication<NestExpressApplication>({
    logger: false,
  });

  //LA MISMA CONFIGURACION QUE main.ts (PREFIJO, VERSIONES, COOKIES, VALIDACION Y FORMATO DE ERRORES)
  configurarAplicacion(app);
  //UN SOLO PUERTO PARA TODA LA SUITE (SUPERTEST ABRIRIA Y CERRARIA UNO POR PETICION)
  await app.listen(0, '127.0.0.1');

  //CADA SUITE EMPIEZA CON LA BASE VACIA. SE VUELVE A COMPROBAR QUE SEA LA DE PRUEBAS ANTES DE BORRAR
  const bd = app.get(DataSource);
  if (!String(bd.options.database).endsWith('_pruebas'))
    throw new Error('La aplicación no está usando la base de pruebas');
  await bd.synchronize(true);
  await app.get(PerfilesService, { strict: false }).onModuleInit();

  return app;
};

//INSERTA UN REGISTRO LLENANDO LAS COLUMNAS OBLIGATORIAS QUE NO SE INDIQUEN
export const crearRegistro = async (
  bd: DataSource,
  tabla: string,
  datos: Record<string, unknown> = {},
): Promise<number> => {
  const entidad = bd.entityMetadatas.find((e) => e.tableName === tabla);
  if (!entidad) throw new Error(`No existe la tabla ${tabla}`);

  const registro: Record<string, unknown> = { ...datos };
  for (const columna of entidad.columns) {
    const opcional =
      columna.isNullable ||
      columna.isGenerated ||
      columna.default !== undefined ||
      columna.isCreateDate ||
      columna.isUpdateDate;
    if (opcional || columna.propertyName in registro) continue;
    const tipo = String(columna.type);
    registro[columna.propertyName] = /char|text/.test(tipo)
      ? 'PRUEBA'.slice(0, Number(columna.length) || 6)
      : /date|time/.test(tipo)
        ? '2026-01-01'
        : tipo === 'boolean'
          ? false
          : 1;
  }

  const guardado = await bd.getRepository(entidad.target).save(registro as any);
  return Number(guardado[entidad.primaryColumns[0].propertyName]);
};

export type Metodo = 'get' | 'post' | 'patch' | 'delete';

//PETICION CON LA COOKIE DE SESION DEL USUARIO (O SIN SESION)
export const crearCliente = (app: NestExpressApplication) => {
  const jwt = app.get(JwtService, { strict: false });

  return (
    metodo: Metodo,
    ruta: string,
    idUsuario?: number,
    cuerpo?: unknown,
  ) => {
    const peticion = request(app.getHttpServer())[metodo](`/api${ruta}`);
    if (idUsuario) {
      const token = jwt.sign(
        { id: idUsuario, nombre: 'PRUEBA' },
        { secret: process.env.SECRET_JWT },
      );
      peticion.set('Cookie', `tokenCookieUser=${token}`);
    }
    return cuerpo === undefined ? peticion : peticion.send(cuerpo as any);
  };
};

//DOS CLIENTES BASE (A Y B) CON SUS CLIENTES Y DOCUMENTOS, Y UN USUARIO DE CADA PERFIL
export const sembrarDatos = async (bd: DataSource) => {
  const crear = (tabla: string, datos?: Record<string, unknown>) =>
    crearRegistro(bd, tabla, datos);
  const usuario = (correoU: string, idPerfilU: number, idEmpresaU = 0) =>
    crear('usuarios', {
      nomUsuario: correoU,
      correoU: `${correoU}@ejemplo.com`,
      passwordU: 'Prueba123*',
      idPerfilU,
      idEmpresaU,
      contrasenaSafelinkU: 'prueba',
    });

  const pais = await crear('paises');
  const estado = await crear('estados', { idPaisE: pais });
  const regimen = await crear('regimen_fiscal');
  const formaPago = await crear('forma_pago');
  const empresa = await crear('empresa', {
    cuotaIvaE: 16,
    costoMinimoCargaSafeSacE: 450,
    costoMonitoreoSatelitalE: 300,
    costoContenedorSecoSafeSacE: 500,
    costoContenedorRefrigeradoSafeSacE: 600,
    costoContenedorIsotanqueSafeSacE: 700,
  });
  await crear('asegurados', { nomAsegurado: 'SAFELINK', isDefaultA: true });
  const comisionista = await crear('comisionistas');
  const distribuidor = await crear('distribuidores', {
    costoMinimoSafelinkD: 0,
  });

  const admin = await usuario('admin', 1);
  const otroAdmin = await usuario('admin2', 1);
  const sac = await usuario('sac', 2);

  const crearGrupo = async (letra: string) => {
    const clienteBase = await crear('cliente_base', {
      nomClienteBase: `BASE ${letra}`,
    });
    const idUsuario = await usuario(
      `cliente${letra}`.toLowerCase(),
      3,
      clienteBase,
    );
    const cliente = await crear('clientes', {
      idClienteBaseC: clienteBase,
      nomCliente: `CLIENTE ${letra}`,
      rfcC: `RFC${letra}`,
      idRegimenFiscalC: regimen,
      idFormaPagoC: formaPago,
      idPaisC: pais,
      idEstadoC: estado,
      idUsuarioC: idUsuario,
    });
    const domicilio = await crear('domicilio_cliente', {
      idClienteDC: cliente,
      idPaisDC: pais,
      idEstadoDC: estado,
      isDefaultDC: true,
    });
    const beneficiario = await crear('beneficiarios', {
      idClienteBaseB: clienteBase,
      nomBeneficiario: `BENEFICIARIO ${letra}`,
      idPaisB: pais,
      idEstadoB: estado,
      idUsuarioB: idUsuario,
    });
    const factura = await crear('facturas', { idClienteF: cliente });
    const cotizacion = await crear('cotizaciones', {
      idUsuarioCot: idUsuario,
      idTipoCotizacionCot: 1,
    });
    const comisionistaCliente = await crear('comisionista_cliente', {
      idClienteCC: cliente,
      idComisionistaCC: comisionista,
    });
    const distribuidorCliente = await crear('distribuidor_cliente', {
      idClienteDC: cliente,
      idDistribuidorDC: distribuidor,
    });
    const seguro = await crear('seguros', {
      idTipoSolicitudSeg: 17980,
      idClienteBaseSeg: clienteBase,
      idBeneficiarioSeg: beneficiario,
      idClienteSeg: cliente,
      idDomicilioClienteSeg: domicilio,
      idUsuarioSeg: idUsuario,
      idEstatusSeg: 1,
      idEstadoOrigenCoberturaSeg: estado,
      idEstadoDestinoCoberturaSeg: estado,
    });
    return {
      clienteBase,
      idUsuario,
      cliente,
      domicilio,
      beneficiario,
      factura,
      cotizacion,
      comisionistaCliente,
      distribuidorCliente,
      seguro,
    };
  };

  return {
    pais,
    estado,
    regimen,
    formaPago,
    empresa,
    comisionista,
    distribuidor,
    admin,
    otroAdmin,
    sac,
    a: await crearGrupo('A'),
    b: await crearGrupo('B'),
  };
};

export type DatosPrueba = Awaited<ReturnType<typeof sembrarDatos>>;
