import { PartialType } from '@nestjs/mapped-types';
import { CreateRegimenFiscalDto } from './create-regimen-fiscal.dto';

export class UpdateRegimenFiscalDto extends PartialType(
  CreateRegimenFiscalDto,
) {}
