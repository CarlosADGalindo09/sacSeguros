import { Module } from '@nestjs/common';
import { SegurosService } from './seguros.service';
import { SegurosController } from './seguros.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Seguros } from './entities/seguros.entity';
import { Bitacora } from 'src/bitacora/entities/bitacora.entity';
import { JwtStrategy } from 'src/auth/jwt.strategy';
import { ContenedorMercancia } from 'src/contenedor-mercancia/entities/contenedor-mercancia.entity';
import { CajaMercancia } from 'src/caja-mercancia/entities/caja-mercancia.entity';
import { Asegurados } from 'src/asegurados/entities/asegurados.entity';
import { Usuarios } from 'src/usuarios/entities/usuarios.entity';
import { Mercancias } from 'src/mercancias/entities/mercancias.entity';
import { Clientes } from 'src/clientes/entities/clientes.entity';
import { CuotasProveedor } from 'src/cuotas-proveedor/entities/cuotas-proveedor.entity';
import { Contenedores } from 'src/contenedores/entities/contenedores.entity';

@Module({
  imports:[TypeOrmModule.forFeature([Seguros,Bitacora,ContenedorMercancia,CajaMercancia,Usuarios,Asegurados,Mercancias,Clientes,CuotasProveedor,Contenedores])],
  controllers: [SegurosController],
  providers: [SegurosService,JwtStrategy],
})
export class SegurosModule {}
