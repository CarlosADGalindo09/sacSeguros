import { Module } from '@nestjs/common';
import { CoberturasService } from './coberturas.service';
import { CoberturasController } from './coberturas.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Coberturas } from './entities/coberturas.entity';
import { JwtStrategy } from 'src/auth/jwt.strategy';

@Module({
  imports:[TypeOrmModule.forFeature([Coberturas])],
  controllers: [CoberturasController],
  providers: [CoberturasService,JwtStrategy],
})
export class CoberturasModule {}
