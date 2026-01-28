import { Module } from '@nestjs/common';
import { ContenedorMercanciaService } from './contenedor-mercancia.service';
import { ContenedorMercanciaController } from './contenedor-mercancia.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Bitacora } from 'src/bitacora/entities/bitacora.entity';
import { ContenedorMercancia } from './entities/contenedor-mercancia.entity';
import { Seguros } from 'src/seguros/entities/seguros.entity';

@Module({
  imports:[TypeOrmModule.forFeature([ContenedorMercancia,Seguros,Bitacora])],
  controllers: [ContenedorMercanciaController],
  providers: [ContenedorMercanciaService],
})
export class ContenedorMercanciaModule {}
