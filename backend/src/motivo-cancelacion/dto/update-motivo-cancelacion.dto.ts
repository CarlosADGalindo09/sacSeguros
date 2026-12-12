import { PartialType } from '@nestjs/mapped-types';
import { CreateMotivoCancelacionDto } from './create-motivo-cancelacion.dto';

export class UpdateMotivoCancelacionDto extends PartialType(
  CreateMotivoCancelacionDto,
) {}
