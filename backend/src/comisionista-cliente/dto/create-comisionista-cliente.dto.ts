import { IsNotEmpty } from "class-validator";

export class CreateComisionistaClienteDto {
    @IsNotEmpty()
    idClienteCC:number;

    @IsNotEmpty()
    idComisionistaCC:number;

    @IsNotEmpty()
    idEsquemaComisionCC:number;
}
