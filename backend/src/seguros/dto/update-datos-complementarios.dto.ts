import { IsOptional, IsString, MaxLength } from "class-validator";

//DATOS QUE SE PUEDEN CORREGIR DESPUES DE CERTIFICAR: SOLO SE GUARDAN EN SAC (NO SE MANDAN A SAFELINK),
//NO CAMBIAN EL TIPO DE SEGURO NI ENTRAN EN EL CALCULO DE LA PRIMA, EL COSTO MINIMO O LA FACTURA
export class UpdateDatosComplementariosDto {
    @IsOptional()
    @IsString()
    @MaxLength(65, { message: 'El segundo beneficiario debe tener maximo 65 caracteres' })
    nomBeneficiarioDosSeg?: string;

    @IsOptional()
    @IsString()
    @MaxLength(25, { message: 'Las placas deben tener maximo 25 caracteres' })
    placasSeg?: string;

    @IsOptional()
    @IsString()
    @MaxLength(25, { message: 'La marca debe tener maximo 25 caracteres' })
    marcaSeg?: string;

    @IsOptional()
    @IsString()
    @MaxLength(25, { message: 'La serie debe tener maximo 25 caracteres' })
    serieSeg?: string;

    @IsOptional()
    @IsString()
    @MaxLength(25, { message: 'El color debe tener maximo 25 caracteres' })
    colorSeg?: string;

    @IsOptional()
    @IsString()
    @MaxLength(25, { message: 'El modelo debe tener maximo 25 caracteres' })
    modeloSeg?: string;

    @IsOptional()
    @IsString()
    @MaxLength(35, { message: 'El motor debe tener maximo 35 caracteres' })
    motorSeg?: string;

    @IsOptional()
    @IsString()
    @MaxLength(65, { message: 'El nombre del chofer debe tener maximo 65 caracteres' })
    nomChoferSeg?: string;
}

//LOS DATOS DEL VEHICULO SOLO EXISTEN EN EL SEGURO DE CARGA
export const CAMPOS_COMPLEMENTARIOS_CONTENEDOR: (keyof UpdateDatosComplementariosDto)[] = ['nomBeneficiarioDosSeg'];
export const CAMPOS_COMPLEMENTARIOS_CARGA: (keyof UpdateDatosComplementariosDto)[] = [
    'nomBeneficiarioDosSeg', 'placasSeg', 'marcaSeg', 'serieSeg', 'colorSeg', 'modeloSeg', 'motorSeg', 'nomChoferSeg',
];
