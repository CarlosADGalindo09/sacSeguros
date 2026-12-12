import { Module } from '@nestjs/common';
import { CarreterasService } from './carreteras.service';
import { CarreterasController } from './carreteras.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Carreteras } from './entities/carreteras.entity';
import { JwtStrategy } from 'src/auth/jwt.strategy';

@Module({
  imports: [TypeOrmModule.forFeature([Carreteras])],
  controllers: [CarreterasController],
  providers: [CarreterasService, JwtStrategy],
})
export class CarreterasModule {}
