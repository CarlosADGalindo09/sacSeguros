import { Module } from '@nestjs/common';
import { UsoCfdiService } from './uso-cfdi.service';
import { UsoCfdiController } from './uso-cfdi.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsoCfdi } from './entities/uso-cfdi.entity';
import { JwtStrategy } from 'src/auth/jwt.strategy';

@Module({
  imports: [TypeOrmModule.forFeature([UsoCfdi])],
  controllers: [UsoCfdiController],
  providers: [UsoCfdiService, JwtStrategy],
})
export class UsoCfdiModule {}
