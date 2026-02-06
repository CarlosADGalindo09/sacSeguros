import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity()
export class RegimenFiscal {
    @PrimaryGeneratedColumn()
    idRegimenFiscal:number

    @Column({type: "varchar", length: 105})
    nomRegimenFiscal:string
}
