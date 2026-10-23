import { Module } from '@nestjs/common';
import { UsuariosService } from './usuarios.service';
import { UsuariosController } from './usuarios.controller';
import { Usuarios } from './entities/usuarios.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtStrategy } from 'src/auth/jwt.strategy';
import { Bitacora } from 'src/bitacora/entities/bitacora.entity';
import { MailService } from './utils/mail.service';
import { BitacoraService } from 'src/bitacora/bitacora.service';
import { RecuperarPasswordService } from './recuperar-password.service';

@Module({
  imports:[TypeOrmModule.forFeature([Usuarios,Bitacora])],
  controllers: [UsuariosController],
  providers: [UsuariosService,JwtStrategy,MailService,BitacoraService,RecuperarPasswordService],
})
export class UsuariosModule {}
