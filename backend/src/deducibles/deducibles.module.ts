import { Module } from '@nestjs/common';
import { DeduciblesService } from './deducibles.service';
import { DeduciblesController } from './deducibles.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Deducibles } from './entities/deducibles.entity';
import { JwtStrategy } from 'src/auth/jwt.strategy';

@Module({
  imports:[TypeOrmModule.forFeature([Deducibles])],
  controllers: [DeduciblesController],
  providers: [DeduciblesService,JwtStrategy],
})
export class DeduciblesModule {}
