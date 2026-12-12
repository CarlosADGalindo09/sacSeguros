import {
  IsArray,
  IsInt,
  IsNotEmpty,
  IsString,
  ArrayNotEmpty,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateComplementoPagoDto {
  @IsString()
  @IsNotEmpty()
  metodoPagoF!: string;

  @Type(() => Number)
  @IsInt()
  idFormaPagoF!: number;

  @Type(() => Number)
  @IsInt()
  idClaveProductoF!: number;

  @Type(() => Number)
  @IsInt()
  idUsoCfdiF!: number;

  @IsArray()
  @ArrayNotEmpty()
  @Type(() => Number)
  @IsInt({ each: true })
  idFacturas!: number[];
}
