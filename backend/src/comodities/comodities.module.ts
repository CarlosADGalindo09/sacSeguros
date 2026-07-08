import { Module } from '@nestjs/common';
import { ComoditiesService } from './comodities.service';
import { ComoditiesController } from './comodities.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Comodities } from './entities/comodity.entity';
import { JwtStrategy } from 'src/auth/jwt.strategy';

@Module({
  imports:[TypeOrmModule.forFeature([Comodities])],
  controllers: [ComoditiesController],
  providers: [ComoditiesService,JwtStrategy],
})
export class ComoditiesModule {}
