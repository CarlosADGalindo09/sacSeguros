import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ContenedoresModule } from './contenedores/contenedores.module';
import { PaisesModule } from './paises/paises.module';
import { EstadosModule } from './estados/estados.module';
import { TransportesModule } from './transportes/transportes.module';
import { EmbarquesModule } from './embarques/embarques.module';
import { CarreterasModule } from './carreteras/carreteras.module';
import { MonedasModule } from './monedas/monedas.module';
import { LineaTransporteModule } from './linea-transporte/linea-transporte.module';
import { VehiculosModule } from './vehiculos/vehiculos.module';
import { TrasladosModule } from './traslados/traslados.module';
import { EmpaquesModule } from './empaques/empaques.module';
import { CodigoPostalModule } from './codigo-postal/codigo-postal.module';
import { BitacoraModule } from './bitacora/bitacora.module';
import { UsuariosModule } from './usuarios/usuarios.module';
import { EmpresaModule } from './empresa/empresa.module';
import { AuthModule } from './auth/auth.module';
import { ConceptosBitacoraModule } from './conceptos-bitacora/conceptos-bitacora.module';
import { HomeModule } from './home/home.module';
import { ClienteBaseModule } from './cliente-base/cliente-base.module';
import { ClientesModule } from './clientes/clientes.module';
import { ComisionistasModule } from './comisionistas/comisionistas.module';
import { DistribuidoresModule } from './distribuidores/distribuidores.module';
import { FormaPagoModule } from './forma-pago/forma-pago.module';
import { RegimenFiscalModule } from './regimen-fiscal/regimen-fiscal.module';
import { BeneficiariosModule } from './beneficiarios/beneficiarios.module';
import { DomicilioClienteModule } from './domicilio-cliente/domicilio-cliente.module';
import { SegurosModule } from './seguros/seguros.module';
import { DistribuidorClienteModule } from './distribuidor-cliente/distribuidor-cliente.module';
import { ComisionistaClienteModule } from './comisionista-cliente/comisionista-cliente.module';
import { AseguradosModule } from './asegurados/asegurados.module';
import { PerfilesModule } from './perfiles/perfiles.module';
import { UbicacionesBienesModule } from './ubicaciones-bienes/ubicaciones-bienes.module';
import { ComoditiesModule } from './comodities/comodities.module';
import { BuquesModule } from './buques/buques.module';
import { PuertoAeropuertoModule } from './puerto-aeropuerto/puerto-aeropuerto.module';
import { CotizacionesModule } from './cotizaciones/cotizaciones.module';
import { FacturasModule } from './facturas/facturas.module';
import { ClaveProductoSatModule } from './clave-producto-sat/clave-producto-sat.module';
import { UsoCfdiModule } from './uso-cfdi/uso-cfdi.module';
import { MotivoCancelacionModule } from './motivo-cancelacion/motivo-cancelacion.module';
import { FacturasPagosModule } from './facturas-pagos/facturas-pagos.module';
import { ScheduleModule } from '@nestjs/schedule';
import { SumasAseguradasContenedorModule } from './sumas-aseguradas-contenedor/sumas-aseguradas-contenedor.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { ReportesModule } from './reportes/reportes.module';
import { TransportistasModule } from './transportistas/transportistas.module';
import { validarEntorno } from './config/validar-entorno';
import { SaludModule } from './salud/salud.module';
import { sincronizarEsquema, tipoBaseDatos } from './config/esquema';

@Module({
  imports: [
    //INF-05: SI FALTA UNA VARIABLE OBLIGATORIA EL BACKEND NO ARRANCA Y DICE CUAL ES
    ConfigModule.forRoot({ cache: true, validate: validarEntorno }),
    TypeOrmModule.forRoot({
      type: tipoBaseDatos(),
      host: process.env.HOST,
      //INF-05: PUERTO Y NUMERO DE CONEXIONES CONFIGURABLES (ANTES FIJOS: 3306 Y EL VALOR DEL DRIVER, 10)
      port: Number(process.env.PUERTO_DB) || 3306,
      username: process.env.USERNAME_DB,
      password: process.env.PASSWORD_DB,
      database: process.env.DATABASE,
      entities: [__dirname + '/**/*.entity{.ts,.js}'],
      //BD-08: SE MANTIENE ACTIVO POR OMISION (COMO HASTA AHORA). CON SINCRONIZAR_ESQUEMA=false EL ARRANQUE YA NO MODIFICA LA
      //BASE: LOS CAMBIOS SE REVISAN ANTES CON "npm run esquema:revisar" Y SE APLICAN A MANO DESPUES DEL RESPALDO
      synchronize: sincronizarEsquema(),

      extra: {
        dateStrings: ['DATE'],
        connectionLimit: Number(process.env.CONEXIONES_DB) || 10,
      },
    }),
    ScheduleModule.forRoot(),
    ContenedoresModule,
    PaisesModule,
    EstadosModule,
    TransportesModule,
    EmbarquesModule,
    CarreterasModule,
    MonedasModule,
    LineaTransporteModule,
    VehiculosModule,
    TrasladosModule,
    EmpaquesModule,
    CodigoPostalModule,
    BitacoraModule,
    UsuariosModule,
    EmpresaModule,
    AuthModule,
    ConceptosBitacoraModule,
    HomeModule,
    ClienteBaseModule,
    ClientesModule,
    ComisionistasModule,
    DistribuidoresModule,
    FormaPagoModule,
    RegimenFiscalModule,
    BeneficiariosModule,
    DomicilioClienteModule,
    SegurosModule,
    DistribuidorClienteModule,
    ComisionistaClienteModule,
    AseguradosModule,
    PerfilesModule,
    UbicacionesBienesModule,
    ComoditiesModule,
    BuquesModule,
    PuertoAeropuertoModule,
    CotizacionesModule,
    FacturasModule,
    ClaveProductoSatModule,
    UsoCfdiModule,
    MotivoCancelacionModule,
    FacturasPagosModule,
    SumasAseguradasContenedorModule,
    DashboardModule,
    ReportesModule,
    TransportistasModule,
    SaludModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
