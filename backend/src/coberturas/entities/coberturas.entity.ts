import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity()
export class Coberturas {
    @PrimaryGeneratedColumn()
    idCobertura:number

    @Column({type: "varchar", length: 505})
    nomCobertura:string
}
