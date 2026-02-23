import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity()
export class Proveedores {
    @PrimaryGeneratedColumn()
    idProveedor: number;

    @Column({type:'varchar',length:65})
    nomProveedor:string;

    @Column({type:'varchar',length:15})
    rfcP:string;

    @Column({type: 'int'})
    idRegimenFiscalP:number;

    @Column({type: 'int'})
    idFormaPagoP:number;

    @Column({type:'varchar',length:55})
    correoP:string;

    @Column({type:'varchar',length:10})
    codigoPostalP:string;

    @Column({type:'varchar',length:255})
    paisP:string;

    @Column({type:'varchar',length:255})
    estadoP:string;

    @Column({type:'varchar',length:255})
    municipioP:string;

    @Column({type:'varchar',length:65})
    coloniaP:string;

    @Column({type:'varchar',length:65})
    calleP:string;

    @Column({type:'varchar',length:55})
    numExteriorP:string;

    @Column({type:'varchar',length:55})
    numInteriorP:string;

    @Column({type: 'int', default: 1})
    idEstatusP:number;
}
