import { Module } from '@nestjs/common';
import { BeneficiariosService } from './beneficiarios.service';
import { BeneficiariosController } from './beneficiarios.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Bitacora } from 'src/bitacora/entities/bitacora.entity';
import { Beneficiarios } from './entities/beneficiarios.entity';
import { JwtStrategy } from 'src/auth/jwt.strategy';
import { Usuarios } from 'src/usuarios/entities/usuarios.entity';

@Module({
  imports:[TypeOrmModule.forFeature([Beneficiarios,Usuarios,Bitacora])],
  controllers: [BeneficiariosController],
  providers: [BeneficiariosService,JwtStrategy],
})
export class BeneficiariosModule {}
