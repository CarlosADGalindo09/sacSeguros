import { Module } from '@nestjs/common';
import { CotizacionesService } from './cotizaciones.service';
import { CotizacionesController } from './cotizaciones.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Cotizaciones } from './entities/cotizaciones.entity';
import { AgentesCotizacion } from './entities/agentes-cotizacion.entity';
import { Bitacora } from 'src/bitacora/entities/bitacora.entity';
import { JwtStrategy } from 'src/auth/jwt.strategy';
import { SendMailService } from './utils/send-cotizacion-mail.service';
import { PdfCotizacionService } from './utils/generar-cotizacion.service';
import { BitacoraService } from 'src/bitacora/bitacora.service';
import { Empresa } from 'src/empresa/entities/empresa.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Cotizaciones,
      AgentesCotizacion,
      Bitacora,
      Empresa,
    ]),
  ],
  controllers: [CotizacionesController],
  providers: [
    CotizacionesService,
    JwtStrategy,
    SendMailService,
    PdfCotizacionService,
    BitacoraService,
  ],
})
export class CotizacionesModule {}
