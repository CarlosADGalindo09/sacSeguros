import { IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';

export class UpdateMonedasDto {
    @IsString()
    @IsNotEmpty()
    @MinLength(1,{message: 'El nombre debe tener minimo 1 caracteres'})
    @MaxLength(20,{message: 'El nombre debe tener minimo 20 caracteres'})
    nomMoneda:string

    @IsString()
    @IsNotEmpty()
    @MinLength(1,{message: 'El codigo debe tener minimo 1 caracteres'})
    @MaxLength(5,{message: 'El codigo debe tener minimo 5 caracteres'})
    codigoM:string
}
