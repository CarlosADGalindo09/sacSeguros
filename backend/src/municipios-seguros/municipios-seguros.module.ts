import { Module } from '@nestjs/common';
import { MunicipiosSegurosService } from './municipios-seguros.service';
import { MunicipiosSegurosController } from './municipios-seguros.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MunicipiosSeguros } from './entities/municipios-seguros.entity';
import { JwtStrategy } from 'src/auth/jwt.strategy';

@Module({
  imports:[TypeOrmModule.forFeature([MunicipiosSeguros])],
  controllers: [MunicipiosSegurosController],
  providers: [MunicipiosSegurosService,JwtStrategy]
})
export class MunicipiosSegurosModule {}
