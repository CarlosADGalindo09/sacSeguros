import { Module } from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import { DashboardController } from './dashboard.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtStrategy } from 'src/auth/jwt.strategy';
import { Seguros } from 'src/seguros/entities/seguros.entity';
import { Clientes } from 'src/clientes/entities/clientes.entity';
import { Comodities } from 'src/comodities/entities/comodity.entity';
import { Facturas } from 'src/facturas/entities/facturas.entity';
import { Empresa } from 'src/empresa/entities/empresa.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Seguros,
      Clientes,
      Comodities,
      Facturas,
      Empresa,
    ]),
  ],
  controllers: [DashboardController],
  providers: [DashboardService, JwtStrategy],
})
export class DashboardModule {}
