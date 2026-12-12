import { PartialType } from '@nestjs/mapped-types';
import { CreateSumasAseguradasContenedorDto } from './create-sumas-aseguradas-contenedor.dto';

export class UpdateSumasAseguradasContenedorDto extends PartialType(
  CreateSumasAseguradasContenedorDto,
) {}
