import { Module } from '@nestjs/common';
import { TipoCambioService } from './tipo-cambio.service';
import { TipoCambioController } from './tipo-cambio.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TipoCambio } from './entities/tipo-cambio.entity';
import { JwtStrategy } from 'src/auth/jwt.strategy';
import { Bitacora } from 'src/bitacora/entities/bitacora.entity';

@Module({
  imports:[TypeOrmModule.forFeature([TipoCambio,Bitacora])],
  controllers: [TipoCambioController],
  providers: [TipoCambioService,JwtStrategy]
})
export class TipoCambioModule {}
