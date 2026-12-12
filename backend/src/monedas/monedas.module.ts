import { Module } from '@nestjs/common';
import { MonedasService } from './monedas.service';
import { MonedasController } from './monedas.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Monedas } from './entities/monedas.entity';
import { JwtStrategy } from 'src/auth/jwt.strategy';
import { Bitacora } from 'src/bitacora/entities/bitacora.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Monedas, Bitacora])],
  controllers: [MonedasController],
  providers: [MonedasService, JwtStrategy],
})
export class MonedasModule {}
