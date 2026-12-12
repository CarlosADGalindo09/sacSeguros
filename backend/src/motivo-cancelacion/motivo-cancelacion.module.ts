import { Module } from '@nestjs/common';
import { MotivoCancelacionService } from './motivo-cancelacion.service';
import { MotivoCancelacionController } from './motivo-cancelacion.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MotivoCancelacion } from './entities/motivo-cancelacion.entity';
import { JwtStrategy } from 'src/auth/jwt.strategy';

@Module({
  imports: [TypeOrmModule.forFeature([MotivoCancelacion])],
  controllers: [MotivoCancelacionController],
  providers: [MotivoCancelacionService, JwtStrategy],
})
export class MotivoCancelacionModule {}
