import { IsBoolean, IsNotEmpty, IsString, MaxLength, MinLength } from "class-validator"

export class CreateRolesDto {
    @IsNotEmpty()
    @IsString()
    @MinLength(1,{message: 'El nombre debe tener minimo 1 caracteres'})
    @MaxLength(20,{message: 'El nombre debe tener maximo 20 caracteres'})
    NomRol:string

    @IsNotEmpty()
    @IsBoolean()//DASHBOARD
    idDashboardRol?:boolean
    
    @IsNotEmpty()
    @IsBoolean()//CONFIGURACION
    idConfiguracionRol?:boolean

    @IsNotEmpty()    
    @IsBoolean()
    idTipoCambioRol?:boolean

    @IsNotEmpty()    
    @IsBoolean()
    idFormaViajaRol?:boolean

    @IsNotEmpty()    
    @IsBoolean()
    idContenedorRol?:boolean

    @IsNotEmpty()    
    @IsBoolean()
    idLineaTrasnporteRol?:boolean

    @IsNotEmpty()    
    @IsBoolean()
    idVehiculosRol?:boolean

    @IsNotEmpty()    
    @IsBoolean()
    idTrasladosRol?:boolean

    @IsNotEmpty()    
    @IsBoolean()
    idEmpaquesRol?:boolean

    @IsNotEmpty()    
    @IsBoolean()
    idMercanciasRol?:boolean

    @IsNotEmpty()    
    @IsBoolean()
    idComisionesRol?:boolean

    @IsNotEmpty()    
    @IsBoolean()
    idHomeRol?:boolean

    @IsNotEmpty()    
    @IsBoolean()
    idBitacoraRol?:boolean

    @IsNotEmpty()    
    @IsBoolean()
    idEmpresaRol?:boolean

    @IsNotEmpty()    
    @IsBoolean()
    idUsuariosRol?:boolean

    @IsNotEmpty()    
    @IsBoolean()
    idRolesRol?:boolean

    @IsNotEmpty()    
    @IsBoolean()//CATALOGOS
    idCatalogosRol?:boolean

    @IsNotEmpty()    
    @IsBoolean()
    idClientesBaseRol?:boolean

    @IsNotEmpty()    
    @IsBoolean()
    idClientesRol?:boolean

    @IsNotEmpty()    
    @IsBoolean()
    idProveedoresRol?:boolean

    @IsNotEmpty()    
    @IsBoolean()
    idDistribuidoresRol?:boolean

    @IsNotEmpty()    
    @IsBoolean()
    idComisionistasRol?:boolean

    @IsNotEmpty()    
    @IsBoolean()
    idBeneficiariosRol?:boolean

    @IsNotEmpty()    
    @IsBoolean()//SEGUROS
    idSegurosRol?:boolean

    @IsNotEmpty()    
    @IsBoolean()//FACTURACION
    idFacturacionRol?:boolean

    @IsNotEmpty()    
    @IsBoolean()//COTIZACIONES
    idCotizacionesRol?:boolean

    @IsNotEmpty()    
    @IsBoolean()//REPORTES
    idReportesRol?:boolean
}
