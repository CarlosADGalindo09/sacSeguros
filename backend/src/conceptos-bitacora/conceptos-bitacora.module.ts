import { Module } from '@nestjs/common';
import { ConceptosBitacoraService } from './conceptos-bitacora.service';
import { ConceptosBitacoraController } from './conceptos-bitacora.controller';

@Module({
  controllers: [ConceptosBitacoraController],
  providers: [ConceptosBitacoraService],
})
export class ConceptosBitacoraModule {}
