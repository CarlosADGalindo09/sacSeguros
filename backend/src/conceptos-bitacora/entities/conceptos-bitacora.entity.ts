import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity()
export class ConceptosBitacora {
    @PrimaryGeneratedColumn()
    idConceptoBitacora:number

    @Column({type: "varchar", length: 105})
    nomConceptoBitacora:string
}
