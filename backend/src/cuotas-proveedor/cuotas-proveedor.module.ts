import { Module } from '@nestjs/common';
import { CuotasProveedorService } from './cuotas-proveedor.service';
import { CuotasProveedorController } from './cuotas-proveedor.controller';
import { Bitacora } from 'src/bitacora/entities/bitacora.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CuotasProveedor } from './entities/cuotas-proveedor.entity';
import { JwtStrategy } from 'src/auth/jwt.strategy';

@Module({
  imports:[TypeOrmModule.forFeature([CuotasProveedor,Bitacora])],
  controllers: [CuotasProveedorController],
  providers: [CuotasProveedorService,JwtStrategy],
})
export class CuotasProveedorModule {}
