import { Module } from '@nestjs/common';
import { EmpaquesService } from './empaques.service';
import { EmpaquesController } from './empaques.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Empaques } from './entities/empaques.entity';
import { JwtStrategy } from 'src/auth/jwt.strategy';
import { Bitacora } from 'src/bitacora/entities/bitacora.entity';
import { BitacoraService } from 'src/bitacora/bitacora.service';

@Module({
  imports: [TypeOrmModule.forFeature([Empaques, Bitacora])],
  controllers: [EmpaquesController],
  providers: [EmpaquesService, JwtStrategy, BitacoraService],
})
export class EmpaquesModule {}
