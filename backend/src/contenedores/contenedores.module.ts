import { Module } from '@nestjs/common';
import { ContenedoresService } from './contenedores.service';
import { ContenedoresController } from './contenedores.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Contenedores } from './entities/contenedores.entity';
import { Bitacora } from 'src/bitacora/entities/bitacora.entity';
import { JwtStrategy } from 'src/auth/jwt.strategy';

@Module({
  imports:[TypeOrmModule.forFeature([Contenedores,Bitacora])],
  controllers: [ContenedoresController],
  providers: [ContenedoresService,JwtStrategy]
})
export class ContenedoresModule {}
