import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity()
export class CertificadoSeguro {
    @PrimaryGeneratedColumn()
    idCertificadoSeguro: number;

    @Column({type:'int'})
    idSeguroCS:number; 

    @Column({type:'int'})
    idProveedorCS:number; 

    @Column({type:'varchar',length:105,nullable:true})
    mercanciaCS:string; 

    @Column({type:'int'})
    idMonedaCS:number; 

    @Column({type: 'int',nullable:true})
    tipoCoberturaCS: number; //basica/todo riesgo

    @Column({ type: "float",nullable:true})
    cuotaAplicadaCS:number;

    @Column({ type: "float",nullable:true})
    costoEmbarqueCS:number;

    @Column({type:'varchar',length:65,nullable:true})
    facturaCS:string;

    @Column({type:'int'})
    idUsuarioCS:number;

    @Column({type:'varchar',length:35,nullable:true})
    certificadoUnoCS:string;

    @Column({type: "varchar", length: 255,nullable:true})
    urlArchivoUnoCS:string;

    @Column({type:'varchar',length:35,nullable:true})
    certificadoDosCS:string;

    @Column({type: "varchar", length: 255,nullable:true})
    urlArchivoDosCS:string;

    @Column({type:'varchar',length:35,nullable:true})
    certificadoTresCS:string;

    @Column({type: "varchar", length: 255,nullable:true})
    urlArchivoTresCS:string;

    @Column({type: "varchar", length: 255,nullable:true})
    motivoCS:string;

    @Column({ type: "datetime",nullable:true})
    fechaSubioCertificadoCS?:string;

    @Column({ type: "datetime"})
    fechaAltaCS:string;

    @Column({type: 'int', default: 0})
    idEstatusCS:number;
}
