import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Usuarios } from 'src/usuarios/entities/usuarios.entity';
import { JwtModule } from '@nestjs/jwt';
import { jwtConstants, opcionesFirmaSesion } from './jwt.constants';
import { JwtStrategy } from './jwt.strategy';
import { TipoCambioService } from 'src/utils/tipo-cambio.service';
import { PerfilesModule } from 'src/perfiles/perfiles.module';
import { BitacoraModule } from 'src/bitacora/bitacora.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Usuarios]),
    PerfilesModule,
    BitacoraModule,
    //SE USA registerAsync PARA QUE EL SECRETO SE LEA DESPUES DE QUE ConfigModule CARGUE EL .env
    JwtModule.registerAsync({
      useFactory: () => ({
        secret: jwtConstants.secret,
        signOptions: opcionesFirmaSesion(),
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy, TipoCambioService],
})
export class AuthModule {}
