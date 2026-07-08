import { Module } from '@nestjs/common';
import { CertificadoSeguroService } from './certificado-seguro.service';
import { CertificadoSeguroController } from './certificado-seguro.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CertificadoSeguro } from './entities/certificado-seguro.entity';
import { Bitacora } from 'src/bitacora/entities/bitacora.entity';
import { JwtStrategy } from 'src/auth/jwt.strategy';
import { Seguros } from 'src/seguros/entities/seguros.entity';
import { Cotizaciones } from 'src/cotizaciones/entities/cotizaciones.entity';

@Module({
  imports:[TypeOrmModule.forFeature([CertificadoSeguro,Seguros,Cotizaciones,Bitacora])],
  controllers: [CertificadoSeguroController],
  providers: [CertificadoSeguroService,JwtStrategy],
})
export class CertificadoSeguroModule {}
