import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity()
export class Carreteras {
    @PrimaryGeneratedColumn()
    idCarretera:number

    @Column({type: "varchar", length: 25})
    nomCarretera:string
}
