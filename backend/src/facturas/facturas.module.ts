import { Module } from '@nestjs/common';
import { FacturasService } from './facturas.service';
import { FacturasController } from './facturas.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Facturas } from './entities/facturas.entity';
import { Bitacora } from 'src/bitacora/entities/bitacora.entity';
import { Empresa } from 'src/empresa/entities/empresa.entity';
import { Clientes } from 'src/clientes/entities/clientes.entity';
import { Seguros } from 'src/seguros/entities/seguros.entity';
import { JwtStrategy } from 'src/auth/jwt.strategy';
import { Proceso } from 'src/proceso/entities/proceso.entity';
import { FormaPago } from 'src/forma-pago/entities/forma-pago.entity';
import { ClaveProductoSat } from 'src/clave-producto-sat/entities/clave-producto-sat.entity';
import { UsoCfdi } from 'src/uso-cfdi/entities/uso-cfdi.entity';
import { DomicilioCliente } from 'src/domicilio-cliente/entities/domicilio-cliente.entity';
import { BitacoraService } from 'src/bitacora/bitacora.service';
import { ThrowErrorService } from 'src/utils/throw-error.service';
import { MotivoCancelacion } from 'src/motivo-cancelacion/entities/motivo-cancelacion.entity';
import { Usuarios } from 'src/usuarios/entities/usuarios.entity';
import { ClienteBase } from 'src/cliente-base/entities/cliente-base.entity';
import { FacturasPagosService } from 'src/facturas-pagos/facturas-pagos.service';
import { FacturasPagos } from 'src/facturas-pagos/entities/facturas-pagos.entity';
import { SegurosModule } from 'src/seguros/seguros.module';
import { FacturaConceptos } from './entities/factura-conceptos.entity';
import { SicofiService } from './sicofi.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Facturas,
      Empresa,
      ClienteBase,
      Clientes,
      DomicilioCliente,
      FormaPago,
      ClaveProductoSat,
      UsoCfdi,
      Seguros,
      Proceso,
      Bitacora,
      MotivoCancelacion,
      Usuarios,
      FacturasPagos,
      FacturaConceptos,
    ]),
    SegurosModule,
  ],
  controllers: [FacturasController],
  providers: [
    FacturasService,
    JwtStrategy,
    BitacoraService,
    ThrowErrorService,
    FacturasPagosService,
    SicofiService,
  ],
})
export class FacturasModule {}
