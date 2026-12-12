import { Module } from '@nestjs/common';
import { FacturasPagosService } from './facturas-pagos.service';
import { FacturasPagosController } from './facturas-pagos.controller';
import { FacturasPagos } from './entities/facturas-pagos.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtStrategy } from 'src/auth/jwt.strategy';
import { BitacoraService } from 'src/bitacora/bitacora.service';
import { Bitacora } from 'src/bitacora/entities/bitacora.entity';
import { Asegurados } from 'src/asegurados/entities/asegurados.entity';

@Module({
  imports: [TypeOrmModule.forFeature([FacturasPagos, Bitacora, Asegurados])],
  controllers: [FacturasPagosController],
  providers: [FacturasPagosService, JwtStrategy, BitacoraService],
})
export class FacturasPagosModule {}
