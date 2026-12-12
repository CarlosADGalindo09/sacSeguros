import { IsInt, IsNumber } from 'class-validator';

export class FacturaAbonoDto {
  @IsInt()
  idFactura!: number;

  @IsNumber()
  abonoNew!: number;
}
