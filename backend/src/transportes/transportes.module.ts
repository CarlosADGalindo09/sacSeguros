import { Module } from '@nestjs/common';
import { TransportesService } from './transportes.service';
import { TransportesController } from './transportes.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Transportes } from './entities/transportes.entity';
import { JwtStrategy } from 'src/auth/jwt.strategy';

@Module({
  imports: [TypeOrmModule.forFeature([Transportes])],
  controllers: [TransportesController],
  providers: [TransportesService, JwtStrategy],
})
export class TransportesModule {}
