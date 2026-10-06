import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Usuarios } from 'src/usuarios/entities/usuarios.entity';
import { JwtModule } from '@nestjs/jwt';
import { jwtConstants } from './jwt.constants';
import { JwtStrategy } from './jwt.strategy';
import { ThrowErrorService } from 'src/utils/throw-error.service';

@Module({
  imports:[TypeOrmModule.forFeature([Usuarios]),
    JwtModule.register({
      secret: jwtConstants.secret,
      signOptions:{expiresIn:'1d'}
    })
  ],
  controllers: [AuthController],
  providers: [AuthService,JwtStrategy,ThrowErrorService],
})
export class AuthModule {}
