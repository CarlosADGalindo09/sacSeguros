import { Module } from '@nestjs/common';
import { ComoditiesService } from './comodities.service';
import { ComoditiesController } from './comodities.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Comodities } from './entities/comodity.entity';
import { JwtStrategy } from 'src/auth/jwt.strategy';
import { GetTokenSafeLinkService } from 'src/utils/get-token-safelink.service';
import { Usuarios } from 'src/usuarios/entities/usuarios.entity';
import { ThrowErrorService } from 'src/utils/throw-error.service';

@Module({
  imports: [TypeOrmModule.forFeature([Comodities, Usuarios])],
  controllers: [ComoditiesController],
  providers: [
    ComoditiesService,
    JwtStrategy,
    GetTokenSafeLinkService,
    ThrowErrorService,
  ],
})
export class ComoditiesModule {}
