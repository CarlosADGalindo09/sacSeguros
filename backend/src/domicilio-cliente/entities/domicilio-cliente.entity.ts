import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity()
export class DomicilioCliente {

    @PrimaryGeneratedColumn()
    idDomicilioCliente: number;

    @Column({type:'int'})
    idClienteDC:number; 

    @Column({type:'varchar',length:10})
    codigoPostalDC:string;

    @Column({type:'varchar',length:255})
    paisDC:string;

    @Column({type:'varchar',length:255})
    estadoDC:string;

    @Column({type:'varchar',length:255})
    municipioDC:string;

    @Column({type:'varchar',length:65})
    coloniaDC:string;

    @Column({type:'varchar',length:65})
    calleDC:string;

    @Column({type:'varchar',length:15})
    numExteriorDC:string;

    @Column({type:'varchar',length:15})
    numInteriorDC?:string;

    @Column({type:'int'})
    diasVencimientoDC:number;

    @Column()
    defaultDC:boolean;
}
