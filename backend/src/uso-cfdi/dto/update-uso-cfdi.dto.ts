import { PartialType } from '@nestjs/mapped-types';
import { CreateUsoCfdiDto } from './create-uso-cfdi.dto';

export class UpdateUsoCfdiDto extends PartialType(CreateUsoCfdiDto) {}
