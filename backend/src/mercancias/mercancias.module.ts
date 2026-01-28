import { Module } from '@nestjs/common';
import { MercanciasService } from './mercancias.service';
import { MercanciasController } from './mercancias.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Mercancias } from './entities/mercancias.entity';
import { JwtStrategy } from 'src/auth/jwt.strategy';
import { Bitacora } from 'src/bitacora/entities/bitacora.entity';
import { TipoMercancia } from 'src/tipo-mercancia/entities/tipo-mercancia.entity';

@Module({
  imports:[TypeOrmModule.forFeature([Mercancias,Bitacora,TipoMercancia])],
  controllers: [MercanciasController],
  providers: [MercanciasService,JwtStrategy]
})
export class MercanciasModule {}
