import { Module } from '@nestjs/common';
import { TipoMercanciaService } from './tipo-mercancia.service';
import { TipoMercanciaController } from './tipo-mercancia.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TipoMercancia } from './entities/tipo-mercancia.entity';
import { JwtStrategy } from 'src/auth/jwt.strategy';

@Module({
  imports:[TypeOrmModule.forFeature([TipoMercancia])],
  controllers: [TipoMercanciaController],
  providers: [TipoMercanciaService,JwtStrategy],
})
export class TipoMercanciaModule {}
