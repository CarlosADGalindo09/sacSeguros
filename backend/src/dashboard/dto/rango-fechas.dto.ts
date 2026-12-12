import { Matches } from 'class-validator';

const FORMATO_FECHA = /^\d{4}-\d{2}-\d{2}$/;

export class RangoFechasDto {
  @Matches(FORMATO_FECHA, {
    message: 'La fecha inicial debe tener el formato AAAA-MM-DD',
  })
  fechaIni!: string;

  @Matches(FORMATO_FECHA, {
    message: 'La fecha final debe tener el formato AAAA-MM-DD',
  })
  fechaFin!: string;
}
