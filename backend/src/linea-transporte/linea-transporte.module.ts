import { Module } from '@nestjs/common';
import { LineaTransporteService } from './linea-transporte.service';
import { LineaTransporteController } from './linea-transporte.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LineaTransporte } from './entities/linea-transporte.entity';
import { JwtStrategy } from 'src/auth/jwt.strategy';
import { Bitacora } from 'src/bitacora/entities/bitacora.entity';
import { BitacoraService } from 'src/bitacora/bitacora.service';

@Module({
  imports: [TypeOrmModule.forFeature([LineaTransporte, Bitacora])],
  controllers: [LineaTransporteController],
  providers: [LineaTransporteService, JwtStrategy, BitacoraService],
})
export class LineaTransporteModule {}
