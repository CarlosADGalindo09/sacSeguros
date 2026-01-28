import { PartialType } from '@nestjs/mapped-types';
import { CreateCarreterasDto } from './create-carreteras.dto';

export class UpdateCarreterasDto extends PartialType(CreateCarreterasDto) {}
