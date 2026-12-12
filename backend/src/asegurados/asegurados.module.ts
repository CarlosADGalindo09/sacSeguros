import { Module } from '@nestjs/common';
import { AseguradosService } from './asegurados.service';
import { AseguradosController } from './asegurados.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Asegurados } from './entities/asegurados.entity';
import { Bitacora } from 'src/bitacora/entities/bitacora.entity';
import { JwtStrategy } from 'src/auth/jwt.strategy';
import { BitacoraService } from 'src/bitacora/bitacora.service';

@Module({
  imports: [TypeOrmModule.forFeature([Asegurados, Bitacora])],
  controllers: [AseguradosController],
  providers: [AseguradosService, JwtStrategy, BitacoraService],
})
export class AseguradosModule {}
