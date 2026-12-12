import { Module } from '@nestjs/common';
import { HomeService } from './home.service';
import { HomeController } from './home.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Home, HomeImagen, HomePdf } from './entities/home.entity';
import { JwtStrategy } from 'src/auth/jwt.strategy';
import { Bitacora } from 'src/bitacora/entities/bitacora.entity';
import { BitacoraService } from 'src/bitacora/bitacora.service';

@Module({
  imports: [TypeOrmModule.forFeature([HomeImagen, HomePdf, Bitacora])],
  controllers: [HomeController],
  providers: [HomeService, JwtStrategy, BitacoraService],
})
export class HomeModule {}
