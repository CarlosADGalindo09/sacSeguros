import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import {
  TASAS_IVA,
  TASAS_RETENCION_ISR,
  TASAS_RETENCION_IVA,
  TasaIva,
} from '../utils/cfdi-impuestos';

export class ConceptoFacturaDto {
  @Type(() => Number)
  @IsInt({ message: 'Selecciona la clave SAT del concepto' })
  idClaveProductoF!: number;

  @IsString()
  @IsNotEmpty({ message: 'La descripción del concepto es obligatoria' })
  @MaxLength(1000, {
    message: 'La descripción debe tener máximo 1000 caracteres',
  })
  descripcion!: string;

  @Type(() => Number)
  @IsNumber(
    { maxDecimalPlaces: 6 },
    { message: 'La cantidad debe tener máximo 6 decimales' },
  )
  @IsPositive({ message: 'La cantidad debe ser mayor a 0' })
  @Max(999999999, { message: 'La cantidad es demasiado grande' })
  cantidad!: number;

  @Type(() => Number)
  @IsNumber(
    { maxDecimalPlaces: 6 },
    { message: 'El precio unitario debe tener máximo 6 decimales' },
  )
  @Min(0, { message: 'El precio unitario no puede ser negativo' })
  @Max(999999999, { message: 'El precio unitario es demasiado grande' })
  valorUnitario!: number;

  @IsIn(TASAS_IVA, { message: 'La tasa de IVA no es válida' })
  tasaIva!: TasaIva;

  @Type(() => Number)
  @IsIn(TASAS_RETENCION_IVA, { message: 'La retención de IVA no es válida' })
  tasaRetIva!: number;

  @Type(() => Number)
  @IsIn(TASAS_RETENCION_ISR, { message: 'La retención de ISR no es válida' })
  tasaRetIsr!: number;
}

//SOLICITUD DE FACTURA CON CONCEPTOS CAPTURADOS (NO VIENE DE SEGUROS)
export class SolicitudLibreDto {
  @Type(() => Number)
  @IsInt({ message: 'Selecciona el cliente' })
  idClienteF!: number;

  @IsOptional()
  @IsString()
  @MaxLength(1000, {
    message: 'El mensaje del PDF debe tener máximo 1000 caracteres',
  })
  mensajePdfF?: string;

  @IsArray()
  @ArrayMinSize(1, { message: 'Agrega al menos un concepto' })
  @ArrayMaxSize(50, { message: 'La factura puede tener máximo 50 conceptos' })
  @ValidateNested({ each: true })
  @Type(() => ConceptoFacturaDto)
  conceptos!: ConceptoFacturaDto[];
}
