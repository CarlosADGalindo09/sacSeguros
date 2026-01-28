import { Column, Entity, PrimaryGeneratedColumn } from "typeorm"

@Entity()
export class Roles {
    @PrimaryGeneratedColumn()
    idRol:number

    @Column({type: "varchar", length: 25})
    NomRol:string

    @Column()//DASHBOARD
    idDashboardRol:boolean

    @Column()//CONFIGURACION
    idConfiguracionRol:boolean

    @Column()
    idTipoCambioRol:boolean

    @Column()
    idFormaViajaRol:boolean

    @Column()
    idContenedorRol:boolean

    @Column()
    idLineaTrasnporteRol:boolean

    @Column()
    idVehiculosRol:boolean

    @Column()
    idTrasladosRol:boolean

    @Column()
    idEmpaquesRol:boolean

    @Column()
    idMercanciasRol:boolean

    @Column()
    idComisionesRol:boolean

    @Column()
    idHomeRol:boolean

    @Column()
    idBitacoraRol:boolean

    @Column()
    idEmpresaRol:boolean

    @Column()
    idUsuariosRol:boolean

    @Column()
    idRolesRol:boolean

    @Column()//CATALOGOS
    idCatalogosRol:boolean

    @Column()
    idClientesBaseRol:boolean

    @Column()
    idClientesRol:boolean

    @Column()
    idProveedoresRol:boolean

    @Column()
    idDistribuidoresRol:boolean

    @Column()
    idComisionistasRol:boolean

    @Column()
    idBeneficiariosRol:boolean

    @Column()//SEGUROS
    idSegurosRol:boolean

    @Column()//FACTURACION
    idFacturacionRol:boolean

    @Column()//COTIZACIONES
    idCotizacionesRol:boolean

    @Column()//REPORTES
    idReportesRol:boolean

    @Column({type:'int',default:1})
    idEstatusRol:number
}
