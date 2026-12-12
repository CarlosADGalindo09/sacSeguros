import {
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

export class InicioFacturasSegurosDto {
  @IsNotEmpty()
  metodoPagoF!: string;

  @IsNotEmpty()
  idFormaPagoF!: number;

  @IsNotEmpty()
  idClaveProductoF!: number;

  @IsNotEmpty()
  idUsoCfdiF!: number;

  @IsNotEmpty()
  idSeguroF!: number;

  @IsNotEmpty()
  idClienteF!: number;
}
