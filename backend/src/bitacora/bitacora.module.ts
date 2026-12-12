import { Module } from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { BitacoraService } from './bitacora.service';
import { BitacoraController } from './bitacora.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Bitacora } from './entities/bitacora.entity';
import { JwtStrategy } from 'src/auth/jwt.strategy';
import { PerfilesModule } from 'src/perfiles/perfiles.module';
import { BitacoraInterceptor } from './bitacora.interceptor';

@Module({
  imports: [TypeOrmModule.forFeature([Bitacora]), PerfilesModule],
  controllers: [BitacoraController],
  providers: [
    BitacoraService,
    JwtStrategy,
    //INTERCEPTOR GLOBAL: AGREGA IP, NAVEGADOR Y DATOS ENVIADOS A TODOS LOS REGISTROS DE LA BITACORA
    { provide: APP_INTERCEPTOR, useClass: BitacoraInterceptor },
  ],
  exports: [BitacoraService],
})
export class BitacoraModule {}
