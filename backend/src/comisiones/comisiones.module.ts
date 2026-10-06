import { Module } from '@nestjs/common';
import { ComisionesService } from './comisiones.service';
import { ComisionesController } from './comisiones.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Comisiones } from './entities/comisiones.entity';
import { Bitacora } from 'src/bitacora/entities/bitacora.entity';
import { JwtStrategy } from 'src/auth/jwt.strategy';
import { RangoComision } from 'src/rango-comision/entities/rango-comision.entity';
import { BitacoraService } from 'src/bitacora/bitacora.service';

@Module({
  imports:[TypeOrmModule.forFeature([Comisiones,Bitacora,RangoComision])],
  controllers: [ComisionesController],
  providers: [ComisionesService,JwtStrategy,BitacoraService],
})
export class ComisionesModule {}
