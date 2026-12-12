import { Module } from '@nestjs/common';
import { DomicilioClienteService } from './domicilio-cliente.service';
import { DomicilioClienteController } from './domicilio-cliente.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Bitacora } from 'src/bitacora/entities/bitacora.entity';
import { DomicilioCliente } from './entities/domicilio-cliente.entity';
import { JwtStrategy } from 'src/auth/jwt.strategy';
import { BitacoraService } from 'src/bitacora/bitacora.service';

@Module({
  imports: [TypeOrmModule.forFeature([DomicilioCliente, Bitacora])],
  controllers: [DomicilioClienteController],
  providers: [DomicilioClienteService, JwtStrategy, BitacoraService],
})
export class DomicilioClienteModule {}
