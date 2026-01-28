import { Module } from '@nestjs/common';
import { RolesService } from './roles.service';
import { RolesController } from './roles.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Roles } from './entities/roles.entity';
import { JwtStrategy } from 'src/auth/jwt.strategy';
import { Bitacora } from 'src/bitacora/entities/bitacora.entity';

@Module({
  imports:[TypeOrmModule.forFeature([Roles,Bitacora])],
  controllers: [RolesController],
  providers: [RolesService,JwtStrategy],
})
export class RolesModule {}
