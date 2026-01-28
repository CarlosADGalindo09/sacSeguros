import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from "typeorm";

@Entity()
export class CodigoPostal {
    @PrimaryGeneratedColumn()
    idCodigoPostal:number

    @Column({type:'varchar',length:20,})
    nomCodigoPostal:string

    @Column({type:'varchar',length:205,})
    estadoCP:string

    @Column({type:'varchar',length:205,})
    municipioCP:string

    @Column({type:'varchar',length:205,})
    coloniaCP:string
}