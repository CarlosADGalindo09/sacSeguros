import { Module } from '@nestjs/common';
import { PerfilesService } from './perfiles.service';
import { PerfilesController } from './perfiles.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Perfiles } from './entities/perfiles.entity';
import { JwtStrategy } from 'src/auth/jwt.strategy';
import { Usuarios } from 'src/usuarios/entities/usuarios.entity';
import { Bitacora } from 'src/bitacora/entities/bitacora.entity';
import { BitacoraService } from 'src/bitacora/bitacora.service';
import { PermisoGuard } from './permiso.guard';

@Module({
  imports: [TypeOrmModule.forFeature([Perfiles, Usuarios, Bitacora])],
  controllers: [PerfilesController],
  providers: [PerfilesService, JwtStrategy, BitacoraService, PermisoGuard],
  exports: [PerfilesService, PermisoGuard],
})
export class PerfilesModule {}
