import { PartialType } from '@nestjs/mapped-types';
import { CreateDistribuidorClienteDto } from './create-distribuidor-cliente.dto';

export class UpdateDistribuidorClienteDto extends PartialType(
  CreateDistribuidorClienteDto,
) {}
