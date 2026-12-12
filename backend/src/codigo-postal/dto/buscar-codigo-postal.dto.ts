import { IsString, Matches } from 'class-validator';

//REN-01: BUSQUEDA POR LOS PRIMEROS DIGITOS DEL CODIGO POSTAL (MINIMO 3, COMO EN LOS FORMULARIOS)
export class BuscarCodigoPostalDto {
  @IsString()
  @Matches(/^\d{3,5}$/, {
    message: 'Escribe de 3 a 5 dígitos del código postal',
  })
  q!: string;
}
