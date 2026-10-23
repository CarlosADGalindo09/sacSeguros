import { PartialType } from '@nestjs/mapped-types';
import { CreatePerfilesDto } from './create-perfiles.dto';

export class UpdatePerfilesDto extends PartialType(CreatePerfilesDto) {}
