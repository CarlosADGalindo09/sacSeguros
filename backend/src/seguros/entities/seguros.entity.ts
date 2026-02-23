import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity()
export class Seguros {
    @PrimaryGeneratedColumn()
    idSeguro: number;

    @Column({type: 'int'})
    idClienteBaseSeg: number;

    @Column({type: 'int'})
    idBeneficiarioSeg: number;

    @Column({type:'varchar',length:65})
    nomBeneficiarioDosSeg:string;

    @Column({type:'varchar',length:65,nullable: true})
    numGuiaSeg:string;

    @Column({type:'varchar',length:25,nullable: true})
    numContenedorSeg:string | null;

    @Column({type: 'int',nullable: true})
    idContenedorSeg: number;

    @Column({type: 'int'})
    remolqueFullSeg: number; //si/no

    @Column({type: 'int'})
    cargaSobreDimencionadaSeg: number; //si/no

    @Column({type: 'int'})
    aseguraContenedorSeg: number;    //si/no

    @Column({ type: "date",nullable: true})
    fechaCoberturaSeg:string | null;

    @Column({ type: "time",nullable: true})
    horaCoberturaSeg:string | null;

    @Column({type:'varchar',length:65,nullable: true})
    nomLineaTransporteSeg:string | null;

    @Column({type: 'int'})
    idLineaTransporteSeg: number;

    @Column({type: 'int'})
    idVehiculoSeg: number;

    @Column({type:'varchar',length:25,nullable: true})
    placasSeg:string | null;

    @Column({type:'varchar',length:25,nullable: true})
    marcaSeg:string | null;

    @Column({type:'varchar',length:25,nullable: true})
    serieSeg:string | null;

    @Column({type:'varchar',length:25,nullable: true})
    colorSeg:string | null;

    @Column({type:'varchar',length:25,nullable: true})
    modeloSeg:string | null;

    @Column()
    aceptoModeloSeg:boolean; //si/no

    @Column({type:'varchar',length:35,nullable: true})
    motorSeg:string | null;

    @Column({type:'varchar',length:65,nullable: true})
    nomChoferSeg:string | null;

    @Column({type: 'int'})
    idTransporteSeg: number;

    @Column({type: 'int'})
    idEmbarqueSeg: number;

    @Column()
    tieneGpsSeg:boolean; //si/no

    @Column({type: 'int'})
    idTrasladoSeg: number;

    @Column({type:'int'})
    idPaisOrigenSeg: number;

    @Column({type:'varchar',length:35,nullable: true})
    referenciaSeg:string | null;

    @Column({type:'int'})
    idPaisOrigenCoberturaSeg: number;

    @Column({type:'int'})
    idPaisDestinoCoberturaSeg: number;

    @Column({type:'int'})
    idEstadoOrigenCoberturaSeg: number;

    @Column({type:'int'})
    idEstadoDestinoCoberturaSeg: number;

    @Column({type:'int'})
    idMunicipioOrigenCoberturaSeg: number;

    @Column({type:'int'})
    idMunicipioDestinoCoberturaSeg: number;

    @Column({type:'varchar',length:65,nullable: true})
    mercanciaSeg:string | null;

    @Column({type: 'int',nullable: true})
    idMercanciaSeg: number | null;

    @Column({type: 'int'})
    idEmpaqueSeg: number;

    @Column({ type: "date",nullable: true})
    fechaLlegadaSeg:string | null;

    @Column({type: 'int'})
    idMonedaSeg: number;

    @Column({ type: "float"})
    costoEmbarqueSeg:number;

    @Column({type: 'int'})
    estadoEmbarqueSeg:number;   //si/no

    @Column({type: 'int'})
    seguroContratadoSeg:number;   //basico/todoriesgo/todas las demas

    @Column({type: 'float'})
    cuotaAsignadaProvSeg:number; 

    @Column({type: 'float'})
    gastoExpedicionProvSeg:number; 
    
    @Column({type: 'float'})
    primaNetaMercanciaProvSeg:number; 
    
    @Column({type: 'float'})
    cuotaAsignadaSecoProvSeg:number; 
    
    @Column({type: 'float'})
    cuotaAsignadaRefrigeradoProvSeg:number; 

    @Column({type: 'float'})
    gastoExpedicionContenedorProvSeg:number; 
    
    @Column({type: 'float'})
    costoContenedorUnoProvSeg:number; 
    
    @Column({type: 'float'})
    costoContenedorDosProvSeg:number; 
    
    @Column({type: 'float'})
    costoPrimaNetaAgenteProvSeg:number; 
    
    @Column({type: 'float'})
    costoPrimaTotalProvSeg:number; 
    
    @Column({type: 'float'})
    costoContenedorUnoClienteSeg:number; 
    
    @Column({type: 'float'})
    costoContenedorDosClienteSeg:number; 
    
    @Column({type: 'float'})
    cuotaAsignadaClienteSeg:number; 
    
    @Column({type: 'float'})
    costoPrimaCobradaClienteSeg:number; 

    @Column({type: 'int'})
    medidaSeguridadSeg: number;

    @Column({type:'varchar',length:505,nullable: true})
    observacionSeg?:string | null;

    @Column({type: 'int'})
    idClienteSeg: number;

    @Column({type: 'int'})
    idDomicilioClienteSeg: number;

    @Column({type: 'int'})
    idCertificadoSeg: number;

    @Column({type: 'int'})
    idAseguradoSeg: number;
    
    @Column({type: 'int'})
    idTipoSeguroSeg: number;

    @Column({type: 'int'})
    idUsuarioSeg: number;

    @Column({ type: "datetime", default: () => '(CURRENT_TIMESTAMP)' })
    fechaAltaSeg:string;

    @Column({type: 'int', default: 0})
    idEstatusSeg:number;

    @Column({type: 'int', default: 0})
    facturadaSeg:number;
}