import { Module } from '@nestjs/common';
import { ClaveProductoSatService } from './clave-producto-sat.service';
import { ClaveProductoSatController } from './clave-producto-sat.controller';
import { ClaveProductoSat } from './entities/clave-producto-sat.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtStrategy } from 'src/auth/jwt.strategy';

@Module({
  imports: [TypeOrmModule.forFeature([ClaveProductoSat])],
  controllers: [ClaveProductoSatController],
  providers: [ClaveProductoSatService, JwtStrategy],
})
export class ClaveProductoSatModule {}
