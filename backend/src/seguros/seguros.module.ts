import { Module } from '@nestjs/common';
import { SegurosService } from './seguros.service';
import { SegurosController } from './seguros.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Seguros } from './entities/seguros.entity';
import { Bitacora } from 'src/bitacora/entities/bitacora.entity';
import { JwtStrategy } from 'src/auth/jwt.strategy';
import { Asegurados } from 'src/asegurados/entities/asegurados.entity';
import { Usuarios } from 'src/usuarios/entities/usuarios.entity';
import { Mercancias } from 'src/mercancias/entities/mercancias.entity';
import { Clientes } from 'src/clientes/entities/clientes.entity';
import { CuotasProveedor } from 'src/cuotas-proveedor/entities/cuotas-proveedor.entity';
import { Contenedores } from 'src/contenedores/entities/contenedores.entity';
import { Paises } from 'src/paises/entities/paises.entity';
import { TipoCambio } from 'src/tipo-cambio/entities/tipo-cambio.entity';
import { Empresa } from 'src/empresa/entities/empresa.entity';
import { CantidadContenedor } from 'src/cantidad-contenedor/entities/cantidad-contenedor.entity';
import { CertificadoSeguro } from 'src/certificado-seguro/entities/certificado-seguro.entity';
import { Cotizaciones } from 'src/cotizaciones/entities/cotizaciones.entity';
import { ExcelSolicitudClienteService } from './utils/generar-excel-cliente.service';
import { UsuariosService } from 'src/usuarios/usuarios.service';
import { SendMailService } from './utils/send-certificado-mail.service';
import { MailService } from 'src/usuarios/utils/mail.service';
import { SendSolicitudMailService } from './utils/send-solicitud-mail.service';
import { ComisionistaCliente } from 'src/comisionista-cliente/entities/comisionista-cliente.entity';
import { DistribuidorCliente } from 'src/distribuidor-cliente/entities/distribuidor-cliente.entity';

@Module({
  imports:[TypeOrmModule.forFeature([Seguros,Bitacora,Usuarios,Asegurados,Mercancias,Clientes,ComisionistaCliente,DistribuidorCliente,CuotasProveedor,Contenedores,Paises,TipoCambio,Empresa,CantidadContenedor,CertificadoSeguro,Cotizaciones,Contenedores])],
  controllers: [SegurosController],
  providers: [SegurosService,JwtStrategy,ExcelSolicitudClienteService,UsuariosService,SendMailService,MailService,SendSolicitudMailService],
})
export class SegurosModule {}
