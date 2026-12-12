import { Module } from '@nestjs/common';
import { EmbarquesService } from './embarques.service';
import { EmbarquesController } from './embarques.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Embarques } from './entities/embarques.entity';
import { JwtStrategy } from 'src/auth/jwt.strategy';

@Module({
  imports: [TypeOrmModule.forFeature([Embarques])],
  controllers: [EmbarquesController],
  providers: [EmbarquesService, JwtStrategy],
})
export class EmbarquesModule {}
