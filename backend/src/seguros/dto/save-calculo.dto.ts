import { IsInt, IsNumber, IsOptional, Min } from "class-validator";

//SOLO SE RECIBE LO QUE CAPTURA EL PERSONAL. LOS IMPORTES, LA CUOTA MINIMA, EL IVA Y EL ESTATUS LOS DETERMINA EL SERVIDOR
export class SaveCalculoDto {

    //CARGA: CUOTA Y PRIMA NETA CAPTURADAS (LA PRIMA NETA TIENE PRIORIDAD)
    @IsOptional()
    @IsNumber()
    @Min(0)
    cuotaCapturada?:number;

    @IsOptional()
    @IsNumber()
    @Min(0)
    primaNetaCapturada?:number;

    //CONTENEDOR: COSTO CAPTURADO Y SU MONEDA
    @IsOptional()
    @IsNumber()
    @Min(0)
    costoContenedorCapturado?:number;

    @IsOptional()
    @IsInt()
    idMonedaCapturada?:number;

    @IsOptional()
    @IsInt()
    @Min(0)
    idCotizacionSeg?:number;

    //LO QUE SE MOSTRO EN PANTALLA: SOLO SE COMPARA, NO SE GUARDA. SI CAMBIO ALGUN COSTO SE PIDE VOLVER A CALCULAR
    @IsNumber()
    totalClienteSeg!:number;

    @IsOptional()
    @IsNumber()
    costoMonitoreoSatelitalSeg?:number;

}
