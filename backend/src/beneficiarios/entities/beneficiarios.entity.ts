import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity()
export class Beneficiarios {
    @PrimaryGeneratedColumn()
    idBeneficiario: number;

    @Column({type:'int'})
    idClienteBaseB:number;

    @Column({type:'varchar',length:65})
    nomBeneficiario:string;

    @Column({type:'varchar',length:15})
    rfcB:string;

    @Column({type:'varchar',length:10})
    codigoPostalB:string;

    @Column({type:'varchar',length:255})
    paisB:string;

    @Column({type:'varchar',length:255})
    estadoB:string;

    @Column({type:'varchar',length:255})
    municipioB:string;

    @Column({type:'varchar',length:65})
    coloniaB:string;

    @Column({type:'varchar',length:65})
    calleB:string;

    @Column({type:'varchar',length:55})
    numExteriorB:string;

    @Column({type:'varchar',length:55})
    numInteriorB:string;

    @Column({type: 'int', default: 1})
    idEstatusB:number;

    @Column({type:'int'})
    idUsuarioB:number;
}
