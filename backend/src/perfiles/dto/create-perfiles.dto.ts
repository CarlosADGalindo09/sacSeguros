import { Transform } from 'class-transformer';
import {
  ArrayUnique,
  IsArray,
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import { CLAVES_MODULOS } from '../permisos.constants';

export class CreatePerfilesDto {
  @IsNotEmpty({ message: 'El nombre del perfil es obligatorio' })
  @IsString()
  @MinLength(1, { message: 'El nombre debe tener minimo 1 caracteres' })
  @MaxLength(50, { message: 'El nombre debe tener maximo 50 caracteres' })
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim().toUpperCase() : value,
  )
  nomPerfil!: string;

  @IsOptional()
  @IsString()
  @MaxLength(150, {
    message: 'La descripción debe tener maximo 150 caracteres',
  })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  descripcionPerfil?: string;

  @IsArray({ message: 'Los permisos deben ser una lista' })
  @ArrayUnique({ message: 'Hay permisos repetidos' })
  @IsIn(CLAVES_MODULOS, {
    each: true,
    message: 'Uno de los módulos seleccionados no existe',
  })
  permisosPerfil!: string[];
}
