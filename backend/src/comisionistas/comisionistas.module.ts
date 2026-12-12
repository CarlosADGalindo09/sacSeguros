import { Module } from '@nestjs/common';
import { ComisionistasService } from './comisionistas.service';
import { ComisionistasController } from './comisionistas.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Comisionistas } from './entities/comisionistas.entity';
import { Bitacora } from 'src/bitacora/entities/bitacora.entity';
import { JwtStrategy } from 'src/auth/jwt.strategy';
import { BitacoraService } from 'src/bitacora/bitacora.service';

@Module({
  imports: [TypeOrmModule.forFeature([Comisionistas, Bitacora])],
  controllers: [ComisionistasController],
  providers: [ComisionistasService, JwtStrategy, BitacoraService],
})
export class ComisionistasModule {}
