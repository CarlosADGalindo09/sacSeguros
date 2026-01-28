import { Module } from '@nestjs/common';
import { ContenedorContenedorService } from './contenedor-contenedor.service';
import { ContenedorContenedorController } from './contenedor-contenedor.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ContenedorContenedor } from './entities/contenedor-contenedor.entity';
import { Bitacora } from 'src/bitacora/entities/bitacora.entity';
import { JwtStrategy } from 'src/auth/jwt.strategy';

@Module({
  imports:[TypeOrmModule.forFeature([ContenedorContenedor,Bitacora])],
  controllers: [ContenedorContenedorController],
  providers: [ContenedorContenedorService,JwtStrategy],
})
export class ContenedorContenedorModule {}
