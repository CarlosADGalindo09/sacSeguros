import { Module } from '@nestjs/common';
import { ClienteBaseService } from './cliente-base.service';
import { ClienteBaseController } from './cliente-base.controller';
import { JwtStrategy } from 'src/auth/jwt.strategy';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ClienteBase } from './entities/cliente-base.entity';
import { Bitacora } from 'src/bitacora/entities/bitacora.entity';
import { BitacoraService } from 'src/bitacora/bitacora.service';

@Module({
  imports: [TypeOrmModule.forFeature([ClienteBase, Bitacora])],
  controllers: [ClienteBaseController],
  providers: [ClienteBaseService, JwtStrategy, BitacoraService],
})
export class ClienteBaseModule {}
