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

    @Column({type: 'int'})
    tieneGpsSeg: number;

    @Column({type: 'int'})
    idTrasladoSeg: number;

    @Column({type:'varchar',length:55})
    paisOrigenSeg: string;

    @Column({type:'varchar',length:35,nullable: true})
    referenciaSeg:string | null;

    @Column({type:'varchar',length:55})
    paisOrigenCoberturaSeg: string;

    @Column({type:'varchar',length:55})
    paisDestinoCoberturaSeg: string;

    @Column({type:'varchar',length:55})
    estadoOrigenCoberturaSeg: string;

    @Column({type:'varchar',length:55})
    estadoDestinoCoberturaSeg: string;

    @Column({type:'varchar',length:55})
    municipioOrigenCoberturaSeg: string;

    @Column({type:'varchar',length:55})
    municipioDestinoCoberturaSeg: string;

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
    seguroContratadoSeg:number;   //basico/todoriesgo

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