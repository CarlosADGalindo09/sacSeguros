import { Module } from '@nestjs/common';
import { ProveedoresService } from './proveedores.service';
import { ProveedoresController } from './proveedores.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Bitacora } from 'src/bitacora/entities/bitacora.entity';
import { Proveedores } from './entities/proveedores.entity';
import { JwtStrategy } from 'src/auth/jwt.strategy';

@Module({
  imports:[TypeOrmModule.forFeature([Proveedores,Bitacora])],
  controllers: [ProveedoresController],
  providers: [ProveedoresService,JwtStrategy],
})
export class ProveedoresModule {}
