import { Module } from '@nestjs/common';
import { CantidadContenedorService } from './cantidad-contenedor.service';
import { CantidadContenedorController } from './cantidad-contenedor.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CantidadContenedor } from './entities/cantidad-contenedor.entity';
import { JwtStrategy } from 'src/auth/jwt.strategy';
import { Proceso } from 'src/proceso/entities/proceso.entity';

@Module({
  imports:[TypeOrmModule.forFeature([CantidadContenedor,Proceso])],
  controllers: [CantidadContenedorController],
  providers: [CantidadContenedorService,JwtStrategy],
})
export class CantidadContenedorModule {}
