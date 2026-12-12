import { Module } from '@nestjs/common';
import { DistribuidorClienteService } from './distribuidor-cliente.service';
import { DistribuidorClienteController } from './distribuidor-cliente.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DistribuidorCliente } from './entities/distribuidor-cliente.entity';
import { JwtStrategy } from 'src/auth/jwt.strategy';
import { Bitacora } from 'src/bitacora/entities/bitacora.entity';
import { BitacoraService } from 'src/bitacora/bitacora.service';

@Module({
  imports: [TypeOrmModule.forFeature([DistribuidorCliente, Bitacora])],
  controllers: [DistribuidorClienteController],
  providers: [DistribuidorClienteService, JwtStrategy, BitacoraService],
})
export class DistribuidorClienteModule {}
