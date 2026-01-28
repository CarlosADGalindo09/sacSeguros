import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ContenedoresModule } from './contenedores/contenedores.module';
import { PaisesModule } from './paises/paises.module';
import { EstadosModule } from './estados/estados.module';
import { MunicipiosModule } from './municipios/municipios.module';
import { TransportesModule } from './transportes/transportes.module';
import { EmbarquesModule } from './embarques/embarques.module';
import { CarreterasModule } from './carreteras/carreteras.module';
import { TipoCambioModule } from './tipo-cambio/tipo-cambio.module';
import { MonedasModule } from './monedas/monedas.module';
import { FormaViajaModule } from './forma-viaja/forma-viaja.module';
import { LineaTransporteModule } from './linea-transporte/linea-transporte.module';
import { VehiculosModule } from './vehiculos/vehiculos.module';
import { TrasladosModule } from './traslados/traslados.module';
import { EmpaquesModule } from './empaques/empaques.module';
import { MercanciasModule } from './mercancias/mercancias.module';
import { CodigoPostalModule } from './codigo-postal/codigo-postal.module';
import { BitacoraModule } from './bitacora/bitacora.module';
import { RolesModule } from './roles/roles.module';
import { UsuariosModule } from './usuarios/usuarios.module';
import { EmpresaModule } from './empresa/empresa.module';
import { PerfilesModule } from './perfiles/perfiles.module';
import { AuthModule } from './auth/auth.module';
import { ConceptosBitacoraModule } from './conceptos-bitacora/conceptos-bitacora.module';
import { HomeModule } from './home/home.module';
import { MulterModule } from '@nestjs/platform-express';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';
import { ClienteBaseModule } from './cliente-base/cliente-base.module';
import { ClientesModule } from './clientes/clientes.module';
import { ComisionistasModule } from './comisionistas/comisionistas.module';
import { DistribuidoresModule } from './distribuidores/distribuidores.module';
import { ProveedoresModule } from './proveedores/proveedores.module';
import { FormaPagoModule } from './forma-pago/forma-pago.module';
import { RegimenFiscalModule } from './regimen-fiscal/regimen-fiscal.module';
import { BeneficiariosModule } from './beneficiarios/beneficiarios.module';
import { DomicilioClienteModule } from './domicilio-cliente/domicilio-cliente.module';
import { SegurosModule } from './seguros/seguros.module';
import { ContenedorMercanciaModule } from './contenedor-mercancia/contenedor-mercancia.module';
import { CajaMercanciaModule } from './caja-mercancia/caja-mercancia.module';
import { ContenedorContenedorModule } from './contenedor-contenedor/contenedor-contenedor.module';
import { ComisionesModule } from './comisiones/comisiones.module';
import { RangoComisionModule } from './rango-comision/rango-comision.module';
import { DistribuidorClienteModule } from './distribuidor-cliente/distribuidor-cliente.module';
import { ComisionistaClienteModule } from './comisionista-cliente/comisionista-cliente.module';
import { CertificadoSeguroModule } from './certificado-seguro/certificado-seguro.module';
import { AseguradosModule } from './asegurados/asegurados.module';
import { TipoMercanciaModule } from './tipo-mercancia/tipo-mercancia.module';
import { CuotasProveedorModule } from './cuotas-proveedor/cuotas-proveedor.module';

@Module({
  imports: [
    /* ServeStaticModule.forRoot({
      rootPath: join(__dirname, '..', 'uploads'), // Carpeta donde están las imágenes
      serveRoot: './uploads', // Ruta base para acceder a las imágenes
    }), */
    ConfigModule.forRoot(),
    TypeOrmModule.forRoot({
      type: 'mysql',
      host: process.env.HOST,
      port: 3306,
      username: process.env.USERNAME_DB,
      password: process.env.PASSWORD_DB,
      database: process.env.DATABASE,
      entities: [__dirname+'/**/*.entity{.ts,.js}'],
      synchronize: true
    }),
    ContenedoresModule,
    PaisesModule,
    EstadosModule,
    MunicipiosModule,
    TransportesModule,
    EmbarquesModule,
    CarreterasModule,
    TipoCambioModule,
    MonedasModule,
    FormaViajaModule,
    LineaTransporteModule,
    VehiculosModule,
    TrasladosModule,
    EmpaquesModule,
    MercanciasModule,
    CodigoPostalModule,
    BitacoraModule,
    RolesModule,
    UsuariosModule,
    EmpresaModule,
    PerfilesModule,
    AuthModule,
    ConceptosBitacoraModule,
    HomeModule,
    ClienteBaseModule,
    ClientesModule,
    ComisionistasModule,
    DistribuidoresModule,
    ProveedoresModule,
    FormaPagoModule,
    RegimenFiscalModule,
    BeneficiariosModule,
    DomicilioClienteModule,
    SegurosModule,
    ContenedorMercanciaModule,
    CajaMercanciaModule,
    ContenedorContenedorModule,
    ComisionesModule,
    RangoComisionModule,
    DistribuidorClienteModule,
    ComisionistaClienteModule,
    CertificadoSeguroModule,
    AseguradosModule,
    TipoMercanciaModule,
    CuotasProveedorModule,],
  controllers: [],
  providers: [],
})
export class AppModule {}
