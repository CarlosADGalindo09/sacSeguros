import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ReportesService } from './reportes.service';
import { ReportesController } from './reportes.controller';
import { ComisionesService } from './comisiones.service';
import { ComisionPagada } from './entities/comision-pagada.entity';
import { JwtStrategy } from 'src/auth/jwt.strategy';
import { PerfilesModule } from 'src/perfiles/perfiles.module';
import { SendMailCuentasVencidad } from 'src/utils/send-mail-cuentas-vencidas.service';

@Module({
  imports: [TypeOrmModule.forFeature([ComisionPagada]), PerfilesModule],
  controllers: [ReportesController],
  providers: [
    ReportesService,
    ComisionesService,
    JwtStrategy,
    SendMailCuentasVencidad,
  ],
})
export class ReportesModule {}
