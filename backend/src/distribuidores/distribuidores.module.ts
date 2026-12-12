import { Module } from '@nestjs/common';
import { DistribuidoresService } from './distribuidores.service';
import { DistribuidoresController } from './distribuidores.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Distribuidores } from './entities/distribuidores.entity';
import { Bitacora } from 'src/bitacora/entities/bitacora.entity';
import { JwtStrategy } from 'src/auth/jwt.strategy';
import { BitacoraService } from 'src/bitacora/bitacora.service';

@Module({
  imports: [TypeOrmModule.forFeature([Distribuidores, Bitacora])],
  controllers: [DistribuidoresController],
  providers: [DistribuidoresService, JwtStrategy, BitacoraService],
})
export class DistribuidoresModule {}
