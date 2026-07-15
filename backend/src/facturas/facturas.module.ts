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
import { CertificadoSeguro } from 'src/certificado-seguro/entities/certificado-seguro.entity';
import { Proceso } from 'src/proceso/entities/proceso.entity';
import { FormaPago } from 'src/forma-pago/entities/forma-pago.entity';
import { ClaveProductoSat } from 'src/clave-producto-sat/entities/clave-producto-sat.entity';
import { UsoCfdi } from 'src/uso-cfdi/entities/uso-cfdi.entity';
import { DomicilioCliente } from 'src/domicilio-cliente/entities/domicilio-cliente.entity';

@Module({
  imports:[TypeOrmModule.forFeature([Facturas,Empresa,Clientes,DomicilioCliente,FormaPago,ClaveProductoSat,UsoCfdi,Seguros,CertificadoSeguro,Proceso,Bitacora])],
  controllers: [FacturasController],
  providers: [FacturasService,JwtStrategy],
})
export class FacturasModule {}
