import { Column, Entity, PrimaryGeneratedColumn } from "typeorm"

@Entity()
export class Seguros {
    @PrimaryGeneratedColumn()
    idSeguro!: number

    @Column({type: 'int'})
    idProveedorSeg!: number

    @Column({type: 'int'})
    idClienteBaseSeg!: number

    @Column({type: 'int'})
    idBeneficiarioSeg!: number

    @Column({type:'varchar',length:65,nullable: true})
    nomBeneficiarioDosSeg!:string | null

    @Column({type:'varchar',length:105})
    numGuiaSeg!:string

    @Column({type: 'int',nullable: true})
    idCargaViajaSeg!: number | null

    @Column({type: 'int',nullable: true})
    idCargaViajaDosSeg!: number | null

    @Column({type: 'int',nullable: true})
    remolqueFullSeg!: number | null //si/no

    @Column({type: 'int',nullable: true})
    cargaSobredimensionadaSeg!: number | null //si/no

    @Column({type: 'int',nullable: true})
    aseguraContenedorSeg!: number | null    //si/no

    @Column({ type: "date",nullable: true})
    fechaCoberturaSeg!:string | null

    @Column({ type: "varchar",length:50,nullable: true})
    horaCoberturaSeg!:string | null

    @Column({ type: "date",nullable: true})
    fechaLlegadaSeg!:string | null

    @Column({type:'varchar',length:25,nullable: true})
    numCajaSeg!:string | null

    @Column({type: 'int',nullable: true})
    calcularCajaSeg!: number | null

    @Column({type:'varchar',length:25,nullable: true})
    numContenedorUnoSeg!:string | null

    @Column({type: 'int',nullable: true})
    idTipoContenedorUnoSeg!: number | null

    @Column({type: 'int',nullable: true})
    idCantidadContenedorUnoSeg!: number | null

    @Column({type: 'int',nullable: true})
    calcularContenedorUnoSeg!: number | null

    @Column({type:'varchar',length:25,nullable: true})
    numContenedorDosSeg!:string | null

    @Column({type: 'int',nullable: true})
    idTipoContenedorDosSeg!: number | null

    @Column({type: 'int',nullable: true})
    idCantidadContenedorDosSeg!: number | null

    @Column({type: 'int',nullable: true})
    calcularContenedorDosSeg!: number | null

    @Column({type:'varchar',length:65,nullable: true})
    nomLineaTransporteSeg!:string | null

    @Column({type: 'int',nullable: true})
    idLineaTransporteSeg!: number | null

    @Column({type: 'int',nullable: true})
    idVehiculoSeg!: number | null

    @Column({type:'varchar',length:25,nullable: true})
    placasSeg!:string | null

    @Column({type:'varchar',length:25,nullable: true})
    marcaSeg!:string | null

    @Column({type:'varchar',length:25,nullable: true})
    serieSeg!:string | null

    @Column({type:'varchar',length:25,nullable: true})
    colorSeg!:string | null

    @Column({type:'varchar',length:25,nullable: true})
    modeloSeg!:string | null

    @Column({type: 'int',nullable: true})
    aceptoModeloSeg!:number | null //si/no q

    @Column({type:'varchar',length:35,nullable: true})
    motorSeg!:string | null

    @Column({type:'varchar',length:65,nullable: true})
    nomChoferSeg!:string | null

    @Column({type: 'int',nullable: true})
    idTransporteSeg!: number | null

    @Column({type:'int',nullable: true})
    idBuqueSeg!:number | null

    @Column({type:'varchar',length:35,nullable: true})
    numViajeBuqueSeg!:string | null

    @Column({type: 'int',nullable: true})
    idEmbarqueSeg!: number | null

    @Column({type: 'int',nullable: true})
    tieneGpsSeg!:number | null //si/no 

    @Column({type: 'int',nullable: true})
    idTrasladoSeg!: number | null

    @Column({type:'int',nullable: true})
    idPaisOrigenSeg!: number | null

    @Column({type:'varchar',length:105,nullable: true})
    referenciaSeg!:string | null

    @Column({type:'int',nullable: true})
    idPaisOrigenCoberturaSeg!: number | null

    @Column({type:'int',nullable: true})
    idPaisDestinoCoberturaSeg!: number | null

    @Column({type:'int'})
    idEstadoOrigenCoberturaSeg!: number

    @Column({type:'int'})
    idEstadoDestinoCoberturaSeg!: number

    @Column({type:'varchar',length:205})
    municipioOrigenCoberturaSeg!: string

    @Column({type:'varchar',length:205})
    municipioDestinoCoberturaSeg!: string

    @Column({type: 'int',nullable: true})
    redondoSeg!:number | null //si/no

    @Column({type:'int',nullable: true})
    idPaisDestinoRedondoSeg!: number | null

    @Column({type:'int',nullable: true})
    idEstadoDestinoRedondoSeg!: number | null

    @Column({type:'varchar',length:205,nullable: true})
    ciudadDestinoRedondoSeg!: string | null

    @Column({type:'int',nullable: true})
    idUbicacionBienesSeg!: number | null

    @Column({type:'int',nullable: true})
    idPuertoCargaSeg!:number | null

    @Column({type:'int',nullable: true})
    idPuertoDescargaSeg!:number | null

    @Column({type:'varchar',length:205,nullable: true})
    rutaViajeSeg!:string | null

    @Column({type:'varchar',length:1055,nullable: true})
    mercanciaSeg!:string | null

    @Column({type: 'int',nullable: true})
    idMercanciaSeg!: number | null

    @Column({type: 'int',nullable: true})
    idEmpaqueSeg!: number | null

    @Column({type: 'int',nullable: true})
    idMonedaSeg!: number | null

    @Column({ type: "decimal",precision: 15,scale: 2,nullable: true})
    costoMercanciaSeg!:number | null

    @Column({ type: "decimal",precision: 15,scale: 6,nullable: true})
    tipoCambioMxnSeg!:number | null

    @Column({ type: "decimal",precision: 15,scale: 2,nullable: true})
    costoMercanciaMxnSeg!:number | null

    @Column({ type: "decimal",precision: 15,scale: 2,nullable: true})
    costoIncrementalMxnSeg!:number | null

    @Column({ type: "float",nullable: true})
    incrementalSeg!:number | null 

    @Column({type: 'int',nullable: true})
    estadoMercanciaSeg!:number | null  //si/no

    @Column({type: 'int',nullable: true})
    seguroContratadoSeg!:number | null  //basico/todoriesgo/todas las demas

    @Column({type: 'float',nullable: true})
    cuotaAsignadaProvSeg!:number | null

    @Column({type: 'float',nullable: true})
    gastoExpedicionProvSeg!:number | null
    
    @Column({type: 'decimal',precision: 15,scale: 2,nullable: true})
    primaNetaMercanciaProvSeg!:number | null
    
    @Column({type: 'decimal',precision: 15,scale: 2,nullable: true})
    cuotaAsignadaContenedorProvSeg!:number | null

    @Column({type: 'float',nullable: true})
    gastoExpedicionContenedorProvSeg!:number | null
    
    @Column({type: 'decimal',precision: 15,scale: 2,nullable: true})
    valorMaximoContenedorUnoProvSeg!:number | null 
    
    @Column({type: 'decimal',precision: 15,scale: 2,nullable: true})
    valorMaximoContenedorDosProvSeg!:number | null 
    
    @Column({type: 'decimal',precision: 15,scale: 2,nullable: true})
    costoContenedorUnoProvSeg!:number | null 
    
    @Column({type: 'decimal',precision: 15,scale: 2,nullable: true})
    costoContenedorDosProvSeg!:number | null 
    
    @Column({type: 'decimal',precision: 15,scale: 2,nullable: true})
    costoPrimaNetaContenedorProvSeg!:number | null
    
    @Column({type: 'decimal',precision: 15,scale: 2,nullable: true})
    costoPrimaNetaAgenteProvSeg!:number | null

    @Column({type: 'decimal',precision: 15,scale: 2,nullable: true})
    ivaAsignadoSeg!:number | null

    @Column({type: 'decimal',precision: 15,scale: 2,nullable: true})
    ivaPrimaTotalProvSeg!:number | null
    
    @Column({type: 'decimal',precision: 15,scale: 2,nullable: true})
    costoPrimaTotalProvSeg!:number | null
    
    @Column({type: 'decimal',precision: 15,scale: 2,nullable: true})
    costoContenedorUnoClienteSeg!:number | null 
    
    @Column({type: 'decimal',precision: 15,scale: 2,nullable: true})
    costoContenedorDosClienteSeg!:number | null 
    
    @Column({type: 'float',nullable: true})
    cuotaAsignadaClienteSeg!:number | null

    @Column({type: 'int', default: 0})
    isCuotaMinimaSeg!:number

    @Column({type: 'decimal',precision: 15,scale: 2,nullable: true})
    costoPrimaCobradaSinIvaSeg!:number | null

    @Column({type: 'decimal',precision: 15,scale: 2,nullable: true})
    ivaPrimaCobradaClienteSeg!:number | null
    
    @Column({type: 'decimal',precision: 15,scale: 2,nullable: true})
    costoPrimaCobradaClienteSeg!:number | null

    @Column({type: 'int',nullable: true})
    idCarreteraSeg!: number | null

    @Column({type:'varchar',length:505,nullable: true})
    observacionSeg?:string | null

    @Column({type: 'int'})
    idClienteSeg!: number

    @Column({type: 'int'})
    idDomicilioClienteSeg!: number

    @Column({type: 'int',nullable: true})
    idCoberturaMercanciaSeg!: number | null

    @Column({type: 'int',nullable: true})
    idCoberturaContenedorSeg!: number | null

    @Column({type: 'int',nullable: true})
    idDeducibleMercanciaSeg!: number | null

    @Column({type: 'int',nullable: true})
    idDeducibleContenedorSeg!: number | null

    @Column({type: 'int',default:0})
    idCertificadoSeg!: number

    @Column({type: 'int'})
    idAseguradoSeg!: number
    
    @Column({type: 'int'})
    idTipoSolicitudSeg!: number

    @Column({type: 'int'})
    idUsuarioSeg!: number

    @Column({ type: "datetime", default: () => '(CURRENT_TIMESTAMP)' })
    fechaAltaSeg!:string

    @Column({type: 'int'})
    idEstatusSeg!:number

    @Column({type: 'int', default: 0})
    idFacturaSeg!:number

    @Column({type: 'int',nullable: true})
    idSeguroSafeLinkSeg!: number | null

    @Column({type: 'varchar',length:105,nullable: true})
    numOperacionSafeLinkSeg!: string | null

    @Column({type: 'varchar',length:105,nullable: true})
    numSeguridadSafeLinkSeg!: string | null

    @Column({ type: "datetime",nullable: true})
    fechaCertificadoSeg!:string | null

    @Column({type: 'int', default: 0})
    idCotizacionSeg!:number

    @Column({type: 'int', default: 0})
    fijarSeg!:number
}