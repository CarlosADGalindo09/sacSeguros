import { Module } from '@nestjs/common';
import { SegurosService } from './seguros.service';
import { SegurosController } from './seguros.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Seguros } from './entities/seguros.entity';
import { Bitacora } from 'src/bitacora/entities/bitacora.entity';
import { JwtStrategy } from 'src/auth/jwt.strategy';
import { ContenedorMercancia } from 'src/contenedor-mercancia/entities/contenedor-mercancia.entity';
import { CajaMercancia } from 'src/caja-mercancia/entities/caja-mercancia.entity';
import { ContenedorContenedor } from 'src/contenedor-contenedor/entities/contenedor-contenedor.entity';
import { Asegurados } from 'src/asegurados/entities/asegurados.entity';
import { Usuarios } from 'src/usuarios/entities/usuarios.entity';

@Module({
  imports:[TypeOrmModule.forFeature([Seguros,Bitacora,ContenedorMercancia,CajaMercancia,ContenedorContenedor,Usuarios,Asegurados])],
  controllers: [SegurosController],
  providers: [SegurosService,JwtStrategy],
})
export class SegurosModule {}
