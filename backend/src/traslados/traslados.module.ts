import { Module } from '@nestjs/common';
import { TrasladosService } from './traslados.service';
import { TrasladosController } from './traslados.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Traslados } from './entities/traslados.entity';
import { JwtStrategy } from 'src/auth/jwt.strategy';
import { Bitacora } from 'src/bitacora/entities/bitacora.entity';
import { BitacoraService } from 'src/bitacora/bitacora.service';

@Module({
  imports: [TypeOrmModule.forFeature([Traslados, Bitacora])],
  controllers: [TrasladosController],
  providers: [TrasladosService, JwtStrategy, BitacoraService],
})
export class TrasladosModule {}
