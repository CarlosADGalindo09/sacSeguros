import { PartialType } from '@nestjs/mapped-types';
import { CreateClaveProductoSatDto } from './create-clave-producto-sat.dto';

export class UpdateClaveProductoSatDto extends PartialType(
  CreateClaveProductoSatDto,
) {}
