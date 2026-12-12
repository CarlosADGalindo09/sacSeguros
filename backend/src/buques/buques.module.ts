import { Module } from '@nestjs/common';
import { BuquesService } from './buques.service';
import { BuquesController } from './buques.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Buques } from './entities/buque.entity';
import { JwtStrategy } from 'src/auth/jwt.strategy';

@Module({
  imports: [TypeOrmModule.forFeature([Buques])],
  controllers: [BuquesController],
  providers: [BuquesService, JwtStrategy],
})
export class BuquesModule {}
