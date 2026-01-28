import { Module } from '@nestjs/common';
import { RangoComisionService } from './rango-comision.service';
import { RangoComisionController } from './rango-comision.controller';
import { RangoComision } from './entities/rango-comision.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtStrategy } from 'src/auth/jwt.strategy';

@Module({
  imports:[TypeOrmModule.forFeature([RangoComision])],
  controllers: [RangoComisionController],
  providers: [RangoComisionService,JwtStrategy],
})
export class RangoComisionModule {}
