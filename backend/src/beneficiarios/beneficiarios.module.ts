import { Module } from '@nestjs/common';
import { BeneficiariosService } from './beneficiarios.service';
import { BeneficiariosController } from './beneficiarios.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Bitacora } from 'src/bitacora/entities/bitacora.entity';
import { Beneficiarios } from './entities/beneficiarios.entity';
import { JwtStrategy } from 'src/auth/jwt.strategy';
import { Usuarios } from 'src/usuarios/entities/usuarios.entity';
import { Paises } from 'src/paises/entities/paises.entity';
import { ClienteBase } from 'src/cliente-base/entities/cliente-base.entity';
import { Clientes } from 'src/clientes/entities/clientes.entity';
import { ClientesService } from 'src/clientes/clientes.service';
import { ClienteBaseService } from 'src/cliente-base/cliente-base.service';
import { DomicilioCliente } from 'src/domicilio-cliente/entities/domicilio-cliente.entity';
import { ThrowErrorService } from 'src/utils/throw-error.service';
import { GetTokenSafeLinkService } from 'src/utils/get-token-safelink.service';
import { BitacoraService } from 'src/bitacora/bitacora.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Beneficiarios,
      Usuarios,
      Bitacora,
      Paises,
      ClienteBase,
      Clientes,
      DomicilioCliente,
    ]),
  ],
  controllers: [BeneficiariosController],
  providers: [
    BeneficiariosService,
    JwtStrategy,
    ClientesService,
    ClienteBaseService,
    ThrowErrorService,
    GetTokenSafeLinkService,
    BitacoraService,
  ],
})
export class BeneficiariosModule {}
