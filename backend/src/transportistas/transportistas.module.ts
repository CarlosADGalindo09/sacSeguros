import { Module } from '@nestjs/common';
import { TransportistasService } from './transportistas.service';
import { TransportistasController } from './transportistas.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Transportistas } from './entities/transportistas.entity';
import { JwtStrategy } from 'src/auth/jwt.strategy';
import { Bitacora } from 'src/bitacora/entities/bitacora.entity';
import { BitacoraService } from 'src/bitacora/bitacora.service';

@Module({
  imports: [TypeOrmModule.forFeature([Transportistas, Bitacora])],
  controllers: [TransportistasController],
  providers: [TransportistasService, JwtStrategy, BitacoraService],
})
export class TransportistasModule {}
