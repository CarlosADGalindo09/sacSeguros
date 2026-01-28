import { IsNotEmpty } from "class-validator";

export class CreateDistribuidorClienteDto {
    @IsNotEmpty()
    idClienteDC:number;

    @IsNotEmpty()
    idDistribuidorDC:number;
}
