import { Type } from 'class-transformer';
import {
  IsDateString,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { Repository, ObjectLiteral } from 'typeorm';
import { ResultadoPaginado } from './v1/respuesta-v1.interceptor';

export const TAMANO_PAGINA_DEFAULT = 25;
export const TAMANO_PAGINA_MAXIMO = 100;

/**
 * REN-02: PARAMETROS COMUNES DE LOS LISTADOS PAGINADOS (?page=1&pageSize=25&q=texto&estatus=2&desde=2026-01-01&hasta=2026-01-31).
 * LOS LISTADOS ANTERIORES (SIN PAGINAR) SIGUEN IGUAL; ESTOS SON RUTAS NUEVAS (/listado).
 */
export class ConsultaPaginadaDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(TAMANO_PAGINA_MAXIMO)
  pageSize: number = TAMANO_PAGINA_DEFAULT;

  /** TEXTO A BUSCAR (CONTIENE) EN LAS COLUMNAS DE BUSQUEDA DE CADA LISTADO */
  @IsOptional()
  @IsString()
  @MaxLength(100)
  q?: string;

  /** ESTATUS EXACTO; SIN VALOR O -1 = TODOS */
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(-1)
  estatus?: number;

  /** FECHA DE ALTA DESDE (INCLUSIVE), AAAA-MM-DD */
  @IsOptional()
  @IsDateString({ strict: true })
  desde?: string;

  /** FECHA DE ALTA HASTA (INCLUSIVE), AAAA-MM-DD */
  @IsOptional()
  @IsDateString({ strict: true })
  hasta?: string;
}

export class ConsultaSegurosDto extends ConsultaPaginadaDto {
  /** IGUAL QUE EL FILTRO DE LA PANTALLA: carga (17980, 18013), contenedor (18018); SIN VALOR = LOS TRES */
  @IsOptional()
  @IsIn(['carga', 'contenedor'])
  tipo?: 'carga' | 'contenedor';
}

export class ConsultaFacturasDto extends ConsultaPaginadaDto {
  /** IGUAL QUE EL FILTRO DE LA PANTALLA: SEGUROS O LIBRE (SOLO FACTURAS, SIN COMPLEMENTOS); SIN VALOR = TODO */
  @IsOptional()
  @IsIn(['SEGUROS', 'LIBRE'])
  origen?: 'SEGUROS' | 'LIBRE';
}

export interface DefinicionListado {
  /** COLUMNAS DEL SELECT (TEXTO FIJO DEL CODIGO, NUNCA DEL USUARIO) */
  columnas: string;
  /** FROM + JOINS (TEXTO FIJO DEL CODIGO) */
  desde: string;
  /** CONDICIONES FIJAS Y SUS PARAMETROS */
  condiciones: string[];
  parametros: unknown[];
  /** COLUMNAS DONDE SE BUSCA q (CONTIENE) */
  columnasBusqueda: string[];
  columnaEstatus?: string;
  columnaFecha?: string;
  /** COLUMNA PARA AGRUPAR Y CONTAR (CUANDO EL JOIN REPITE FILAS) */
  agruparPor?: string;
  ordenarPor: string;
}

//EN LIKE, % Y _ SON COMODINES: SE ESCAPAN PARA QUE SE BUSQUEN COMO TEXTO
export const escaparLike = (texto: string) =>
  texto.replace(/[\\%_]/g, (c) => `\\${c}`);

export async function consultarPaginado<T extends ObjectLiteral>(
  repositorio: Repository<T>,
  definicion: DefinicionListado,
  consulta: ConsultaPaginadaDto,
): Promise<ResultadoPaginado<Record<string, unknown>>> {
  const condiciones = [...definicion.condiciones];
  const parametros = [...definicion.parametros];

  const texto = consulta.q?.trim();
  if (texto && definicion.columnasBusqueda.length) {
    condiciones.push(
      `(${definicion.columnasBusqueda.map((c) => `${c} LIKE ?`).join(' OR ')})`,
    );
    definicion.columnasBusqueda.forEach(() =>
      parametros.push(`%${escaparLike(texto)}%`),
    );
  }
  if (
    definicion.columnaEstatus &&
    consulta.estatus !== undefined &&
    consulta.estatus !== -1
  ) {
    condiciones.push(`${definicion.columnaEstatus} = ?`);
    parametros.push(consulta.estatus);
  }
  if (definicion.columnaFecha && consulta.desde) {
    condiciones.push(`${definicion.columnaFecha} >= ?`);
    parametros.push(`${consulta.desde.slice(0, 10)} 00:00:00`);
  }
  if (definicion.columnaFecha && consulta.hasta) {
    condiciones.push(`${definicion.columnaFecha} <= ?`);
    parametros.push(`${consulta.hasta.slice(0, 10)} 23:59:59`);
  }

  const where = condiciones.length ? ` WHERE ${condiciones.join(' AND ')}` : '';
  const conteo = definicion.agruparPor
    ? `COUNT(DISTINCT ${definicion.agruparPor})`
    : 'COUNT(*)';
  const agrupar = definicion.agruparPor
    ? ` GROUP BY ${definicion.agruparPor}`
    : '';
  const page = consulta.page ?? 1;
  const pageSize = consulta.pageSize ?? TAMANO_PAGINA_DEFAULT;

  const [[{ total }], filas] = await Promise.all([
    repositorio.query(
      `SELECT ${conteo} AS total FROM ${definicion.desde}${where}`,
      parametros,
    ),
    repositorio.query(
      `SELECT ${definicion.columnas} FROM ${definicion.desde}${where}${agrupar} ORDER BY ${definicion.ordenarPor} LIMIT ? OFFSET ?`,
      [...parametros, pageSize, (page - 1) * pageSize],
    ),
  ]);

  return new ResultadoPaginado(filas, { page, pageSize, total: Number(total) });
}
