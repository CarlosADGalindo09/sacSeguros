import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity()
export class Embarques {
    @PrimaryGeneratedColumn()
    idEmbarque:number

    @Column({type: "varchar", length: 25})
    nomEmbarque:string
}
