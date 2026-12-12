import { Module } from '@nestjs/common';
import { RegimenFiscalService } from './regimen-fiscal.service';
import { RegimenFiscalController } from './regimen-fiscal.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RegimenFiscal } from './entities/regimen-fiscal.entity';
import { JwtStrategy } from 'src/auth/jwt.strategy';

@Module({
  imports: [TypeOrmModule.forFeature([RegimenFiscal])],
  controllers: [RegimenFiscalController],
  providers: [RegimenFiscalService, JwtStrategy],
})
export class RegimenFiscalModule {}
