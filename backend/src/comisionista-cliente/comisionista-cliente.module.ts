import { Module } from '@nestjs/common';
import { ComisionistaClienteService } from './comisionista-cliente.service';
import { ComisionistaClienteController } from './comisionista-cliente.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ComisionistaCliente } from './entities/comisionista-cliente.entity';
import { JwtStrategy } from 'src/auth/jwt.strategy';
import { Bitacora } from 'src/bitacora/entities/bitacora.entity';
import { BitacoraService } from 'src/bitacora/bitacora.service';

@Module({
  imports: [TypeOrmModule.forFeature([ComisionistaCliente, Bitacora])],
  controllers: [ComisionistaClienteController],
  providers: [ComisionistaClienteService, JwtStrategy, BitacoraService],
})
export class ComisionistaClienteModule {}
