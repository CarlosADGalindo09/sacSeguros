import { Module } from '@nestjs/common';
import { FormaViajaService } from './forma-viaja.service';
import { FormaViajaController } from './forma-viaja.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FormaViaja } from './entities/forma-viaja.entity';
import { JwtStrategy } from 'src/auth/jwt.strategy';
import { Bitacora } from 'src/bitacora/entities/bitacora.entity';

@Module({
  imports:[TypeOrmModule.forFeature([FormaViaja,Bitacora])],
  controllers: [FormaViajaController],
  providers: [FormaViajaService,JwtStrategy]
})
export class FormaViajaModule {}
