import { IsDate, IsOptional, IsTimeZone, IsNotEmpty, IsNumber, IsPositive, IsString, MaxLength, MinLength } from "class-validator";

export class CreateSegurosDto {

    @IsNotEmpty()
    @IsNumber()
    @IsPositive()
    idClienteBaseSeg: number;

    @IsNotEmpty()
    @IsNumber()
    @IsPositive()
    idBeneficiarioSeg: number;
    
    @IsOptional()
    nomBeneficiarioDosSeg:string;

    @IsOptional()
    numGuiaSeg:string;

    @IsOptional()
    numContenedorSeg: string;

    @IsOptional()
    idContenedorSeg: number;

    @IsNotEmpty()
    @IsNumber()
    remolqueFullSeg:number; //si/no

    @IsNotEmpty()
    @IsNumber()
    aseguraContenedorSeg:number;    //si/no

    @IsOptional()
    fechaCoberturaSeg:string;

    @IsOptional()
    horaCoberturaSeg:string;

    @IsOptional()
    nomLineaTransporteSeg:string;

    @IsNotEmpty()
    @IsNumber()
    idLineaTransporteSeg: number;

    @IsNotEmpty()
    @IsNumber()
    idVehiculoSeg: number;

    @IsOptional()
    placasSeg:string;

    @IsOptional()
    marcaSeg:string;

    @IsOptional()
    serieSeg:string;

    @IsOptional()
    colorSeg:string;

    @IsOptional()
    modeloSeg:string;

    @IsNotEmpty()
    aceptoModeloSeg:boolean;   //si/no

    @IsOptional()
    motorSeg:string;

    @IsOptional()
    nomChoferSeg:string;

    @IsNotEmpty()
    @IsNumber()
    idTransporteSeg: number;

    @IsNotEmpty()
    @IsNumber()
    idEmbarqueSeg: number;

    @IsNotEmpty()
    @IsNumber()
    tieneGpsSeg: number;

    @IsNotEmpty()
    @IsNumber()
    idTrasladoSeg: number;

    @IsNotEmpty()
    @IsString()
    @MinLength(1,{message: 'El pais debe tener minimo 1 caracteres'})
    @MaxLength(50,{message: 'El pais debe tener minimo 50 caracteres'})
    paisOrigenSeg: string;

    @IsOptional()
    referenciaSeg:string;

    @IsNotEmpty()
    @IsString()
    @MinLength(1,{message: 'El pais debe tener minimo 1 caracteres'})
    @MaxLength(50,{message: 'El pais debe tener minimo 50 caracteres'})
    paisOrigenCoberturaSeg: string;

    @IsNotEmpty()
    @IsString()
    @MinLength(1,{message: 'El pais debe tener minimo 1 caracteres'})
    @MaxLength(50,{message: 'El pais debe tener minimo 50 caracteres'})
    paisDestinoCoberturaSeg: string;

    @IsNotEmpty()
    @IsString()
    @MinLength(1,{message: 'El estado debe tener minimo 1 caracteres'})
    @MaxLength(50,{message: 'El estado debe tener minimo 50 caracteres'})
    estadoOrigenCoberturaSeg: string;

    @IsNotEmpty()
    @IsString()
    @MinLength(1,{message: 'El estado debe tener minimo 1 caracteres'})
    @MaxLength(50,{message: 'El estado debe tener minimo 50 caracteres'})
    estadoDestinoCoberturaSeg: string;

    @IsNotEmpty()
    @IsString()
    @MinLength(1,{message: 'El municipio debe tener minimo 1 caracteres'})
    @MaxLength(50,{message: 'El municipio debe tener minimo 50 caracteres'})
    municipioOrigenCoberturaSeg: string;

    @IsNotEmpty()
    @IsString()
    @MinLength(1,{message: 'El municipio debe tener minimo 1 caracteres'})
    @MaxLength(50,{message: 'El municipio debe tener minimo 50 caracteres'})
    municipioDestinoCoberturaSeg: string;

    @IsOptional()
    mercanciaSeg:string;

    @IsNotEmpty()
    @IsNumber()
    idEmpaqueSeg: number;

    @IsOptional()
    fechaLlegadaSeg:string;

    @IsNotEmpty()
    @IsNumber()
    idMonedaSeg: number;

    @IsNotEmpty()   
    costoEmbarqueSeg:number;

    @IsNotEmpty()
    @IsNumber()
    estadoEmbarqueSeg:number;   //si/no

    @IsNotEmpty()
    @IsNumber()
    seguroContratadoSeg:number;   //basico/todoriesgo

    @IsOptional()
    medidaSeguridadSeg:number;

    @IsOptional()
    observacionSeg?:string;

    @IsNotEmpty()
    @IsNumber()
    @IsPositive()
    idClienteSeg: number;

    @IsNotEmpty()
    @IsNumber()
    @IsPositive()
    idDomicilioClienteSeg: number;

    @IsNotEmpty()
    @IsNumber()
    idCertificadoSeg: number;

    @IsNotEmpty()
    @IsNumber()
    idAseguradoSeg: number;

    @IsNotEmpty()
    @IsNumber()
    @IsPositive()
    idTipoSeguroSeg: number;

    @IsNotEmpty()
    @IsNumber()
    idUsuarioSeg: number;
}
