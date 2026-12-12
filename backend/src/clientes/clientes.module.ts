import { Module } from '@nestjs/common';
import { ClientesService } from './clientes.service';
import { ClientesController } from './clientes.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Clientes } from './entities/clientes.entity';
import { Bitacora } from 'src/bitacora/entities/bitacora.entity';
import { JwtStrategy } from 'src/auth/jwt.strategy';
import { DomicilioCliente } from 'src/domicilio-cliente/entities/domicilio-cliente.entity';
import { Usuarios } from 'src/usuarios/entities/usuarios.entity';
import { BitacoraService } from 'src/bitacora/bitacora.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Clientes, Bitacora, DomicilioCliente, Usuarios]),
  ],
  controllers: [ClientesController],
  providers: [ClientesService, JwtStrategy, BitacoraService],
})
export class ClientesModule {}
