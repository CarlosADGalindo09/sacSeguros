import { Module } from '@nestjs/common';
import { UbicacionesBienesService } from './ubicaciones-bienes.service';
import { UbicacionesBienesController } from './ubicaciones-bienes.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UbicacionesBienes } from './entities/ubicaciones-bienes.entity';
import { JwtStrategy } from 'src/auth/jwt.strategy';

@Module({
  imports: [TypeOrmModule.forFeature([UbicacionesBienes])],
  controllers: [UbicacionesBienesController],
  providers: [UbicacionesBienesService, JwtStrategy],
})
export class UbicacionesBienesModule {}
