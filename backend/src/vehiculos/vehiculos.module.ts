import { Module } from '@nestjs/common';
import { VehiculosService } from './vehiculos.service';
import { VehiculosController } from './vehiculos.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Vehiculos } from './entities/vehiculos.entity';
import { JwtStrategy } from 'src/auth/jwt.strategy';
import { Bitacora } from 'src/bitacora/entities/bitacora.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Vehiculos,Bitacora])],
  controllers: [VehiculosController],
  providers: [VehiculosService,JwtStrategy]
})
export class VehiculosModule {}
