import { Module } from '@nestjs/common';
import { MunicipiosService } from './municipios.service';
import { MunicipiosController } from './municipios.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Municipios } from './entities/municipios.entity';
import { JwtStrategy } from 'src/auth/jwt.strategy';

@Module({
  imports:[TypeOrmModule.forFeature([Municipios])],
  controllers: [MunicipiosController],
  providers: [MunicipiosService,JwtStrategy],
})
export class MunicipiosModule {}
