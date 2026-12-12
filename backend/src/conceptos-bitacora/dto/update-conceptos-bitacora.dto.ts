import { PartialType } from '@nestjs/mapped-types';
import { CreateConceptosBitacoraDto } from './create-conceptos-bitacora.dto';

export class UpdateConceptosBitacoraDto extends PartialType(
  CreateConceptosBitacoraDto,
) {}
