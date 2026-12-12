import { PartialType } from '@nestjs/mapped-types';
import { CreateComisionistaClienteDto } from './create-comisionista-cliente.dto';

export class UpdateComisionistaClienteDto extends PartialType(
  CreateComisionistaClienteDto,
) {}
