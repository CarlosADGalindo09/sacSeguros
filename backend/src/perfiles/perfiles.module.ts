import { Module } from '@nestjs/common';
import { PerfilesService } from './perfiles.service';
import { PerfilesController } from './perfiles.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Perfiles } from './entities/perfiles.entity';
import { JwtStrategy } from 'src/auth/jwt.strategy';

@Module({
  imports:[TypeOrmModule.forFeature([Perfiles])],
  controllers: [PerfilesController],
  providers: [PerfilesService,JwtStrategy],
})
export class PerfilesModule {}
