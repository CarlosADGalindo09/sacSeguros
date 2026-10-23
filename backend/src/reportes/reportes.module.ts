import { Module } from '@nestjs/common';
import { ReportesService } from './reportes.service';
import { ReportesController } from './reportes.controller';
import { JwtStrategy } from 'src/auth/jwt.strategy';
import { PerfilesModule } from 'src/perfiles/perfiles.module';
import { SendMailCuentasVencidad } from 'src/utils/send-mail-cuentas-vencidas.service';

@Module({
  imports:[PerfilesModule],
  controllers: [ReportesController],
  providers: [ReportesService,JwtStrategy,SendMailCuentasVencidad],
})
export class ReportesModule {}
