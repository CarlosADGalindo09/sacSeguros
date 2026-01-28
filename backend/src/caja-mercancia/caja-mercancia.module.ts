import { Module } from '@nestjs/common';
import { CajaMercanciaService } from './caja-mercancia.service';
import { CajaMercanciaController } from './caja-mercancia.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CajaMercancia } from './entities/caja-mercancia.entity';
import { Bitacora } from 'src/bitacora/entities/bitacora.entity';
import { JwtStrategy } from 'src/auth/jwt.strategy';

@Module({
  imports:[TypeOrmModule.forFeature([CajaMercancia,Bitacora])],
  controllers: [CajaMercanciaController],
  providers: [CajaMercanciaService,JwtStrategy],
})
export class CajaMercanciaModule {}
