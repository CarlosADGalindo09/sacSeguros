import { Module } from '@nestjs/common';
import { CodigoPostalService } from './codigo-postal.service';
import { CodigoPostalController } from './codigo-postal.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CodigoPostal } from './entities/codigo-postal.entity';
import { JwtStrategy } from 'src/auth/jwt.strategy';

@Module({
  imports: [TypeOrmModule.forFeature([CodigoPostal])],
  controllers: [CodigoPostalController],
  providers: [CodigoPostalService, JwtStrategy],
})
export class CodigoPostalModule {}
