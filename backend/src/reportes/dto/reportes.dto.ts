import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsEmail,
  IsIn,
  IsInt,
  IsNumber,
  IsOptional,
  Matches,
  Max,
  Min,
} from 'class-validator';

const FORMATO_FECHA = /^\d{4}-\d{2}-\d{2}$/;

export const ESTATUS_REPORTE_CLIENTES = [
  'todas',
  'pagadas',
  'pendientes',
] as const;
export type EstatusReporteClientes = (typeof ESTATUS_REPORTE_CLIENTES)[number];

//FILTROS DEL REPORTE DE CLIENTES (FACTURAS POR CLIENTE)
export class ReporteClientesDto {
  @IsOptional()
  @Matches(FORMATO_FECHA, {
    message: 'La fecha inicial debe tener el formato AAAA-MM-DD',
  })
  fechaDesde?: string;

  @IsOptional()
  @Matches(FORMATO_FECHA, {
    message: 'La fecha final debe tener el formato AAAA-MM-DD',
  })
  fechaHasta?: string;

  @IsOptional()
  @IsIn(ESTATUS_REPORTE_CLIENTES, {
    message: 'El estatus debe ser todas, pagadas o pendientes',
  })
  estatus?: EstatusReporteClientes;
}

//FILTRO DEL REPORTE DE FACTURACION ANUAL
export class ReporteAnualDto {
  @Type(() => Number)
  @IsInt({ message: 'El año no es valido' })
  @Min(2000, { message: 'El año no es valido' })
  @Max(2100, { message: 'El año no es valido' })
  anio!: number;
}

//CORREOS EXTRA (ADEMAS DEL CORREO DEL CLIENTE) A LOS QUE SE MANDA EL ESTADO DE CUENTA
export class EnviarEstadoCuentaDto {
  @IsArray()
  @ArrayMaxSize(20, { message: 'Se pueden agregar maximo 20 correos' })
  @IsEmail({}, { each: true, message: 'Uno de los correos no es valido' })
  @Transform(({ value }) =>
    Array.isArray(value)
      ? value.map((correo) => String(correo).trim().toLowerCase())
      : value,
  )
  correosAdicionales!: string[];
}

//FILTROS DEL REPORTE DE COMISIONES A PAGAR (DISTRIBUIDORES Y COMISIONISTAS SELECCIONADOS)
export class ReporteComisionesDto {
  @Matches(FORMATO_FECHA, {
    message: 'La fecha inicial debe tener el formato AAAA-MM-DD',
  })
  fechaDesde!: string;

  @Matches(FORMATO_FECHA, {
    message: 'La fecha final debe tener el formato AAAA-MM-DD',
  })
  fechaHasta!: string;

  @IsArray()
  @ArrayMaxSize(1000, {
    message: 'Se pueden seleccionar maximo 1000 distribuidores',
  })
  @IsInt({ each: true, message: 'Uno de los distribuidores no es valido' })
  idsDistribuidores!: number[];

  @IsArray()
  @ArrayMaxSize(1000, {
    message: 'Se pueden seleccionar maximo 1000 comisionistas',
  })
  @IsInt({ each: true, message: 'Uno de los comisionistas no es valido' })
  idsComisionistas!: number[];
}

//MARCA COMO PAGADAS LAS COMISIONES DEL REPORTE. LOS TOTALES SON LOS QUE VIO EL USUARIO:
//EL MONTO SE VUELVE A CALCULAR EN EL SERVIDOR Y SI YA NO COINCIDE NO SE PROCESA
export class ProcesarComisionesDto extends ReporteComisionesDto {
  @IsInt({ message: 'El total de comisiones a procesar no es valido' })
  @Min(1, { message: 'No hay comisiones por procesar' })
  totalRegistros!: number;

  @IsNumber({}, { message: 'El monto a procesar no es valido' })
  totalComisiones!: number;
}
