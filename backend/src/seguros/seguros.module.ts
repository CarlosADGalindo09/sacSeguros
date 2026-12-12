import { Module } from '@nestjs/common';
import { SegurosService } from './seguros.service';
import { SegurosController } from './seguros.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Seguros } from './entities/seguros.entity';
import { Bitacora } from 'src/bitacora/entities/bitacora.entity';
import { JwtStrategy } from 'src/auth/jwt.strategy';
import { Asegurados } from 'src/asegurados/entities/asegurados.entity';
import { Usuarios } from 'src/usuarios/entities/usuarios.entity';
import { Clientes } from 'src/clientes/entities/clientes.entity';
import { Paises } from 'src/paises/entities/paises.entity';
import { Empresa } from 'src/empresa/entities/empresa.entity';
import { Cotizaciones } from 'src/cotizaciones/entities/cotizaciones.entity';
import { ExcelSolicitudClienteService } from './utils/generar-excel-cliente.service';
import { UsuariosService } from 'src/usuarios/usuarios.service';
import { SendMailService } from './utils/send-certificado-mail.service';
import { MailService } from 'src/usuarios/utils/mail.service';
import { SendSolicitudMailService } from './utils/send-solicitud-mail.service';
import { ComisionistaCliente } from 'src/comisionista-cliente/entities/comisionista-cliente.entity';
import { DistribuidorCliente } from 'src/distribuidor-cliente/entities/distribuidor-cliente.entity';
import { Beneficiarios } from 'src/beneficiarios/entities/beneficiarios.entity';
import { BitacoraService } from 'src/bitacora/bitacora.service';
import { GetTokenSafeLinkService } from 'src/utils/get-token-safelink.service';
import { ThrowErrorService } from 'src/utils/throw-error.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Seguros,
      Bitacora,
      Usuarios,
      Asegurados,
      Clientes,
      Beneficiarios,
      ComisionistaCliente,
      DistribuidorCliente,
      Paises,
      Empresa,
      Cotizaciones,
    ]),
  ],
  controllers: [SegurosController],
  providers: [
    SegurosService,
    JwtStrategy,
    ExcelSolicitudClienteService,
    UsuariosService,
    SendMailService,
    MailService,
    SendSolicitudMailService,
    BitacoraService,
    GetTokenSafeLinkService,
    ThrowErrorService,
  ],
  exports: [SegurosService],
})
export class SegurosModule {}
