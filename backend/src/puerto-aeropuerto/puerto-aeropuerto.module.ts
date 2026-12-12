import { Module } from '@nestjs/common';
import { PuertoAeropuertoService } from './puerto-aeropuerto.service';
import { PuertoAeropuertoController } from './puerto-aeropuerto.controller';
import { PuertoAeropuerto } from './entities/puerto-aeropuerto.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtStrategy } from 'src/auth/jwt.strategy';

@Module({
  imports: [TypeOrmModule.forFeature([PuertoAeropuerto])],
  controllers: [PuertoAeropuertoController],
  providers: [PuertoAeropuertoService, JwtStrategy],
})
export class PuertoAeropuertoModule {}
