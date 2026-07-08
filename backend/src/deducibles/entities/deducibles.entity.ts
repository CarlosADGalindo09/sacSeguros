import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity()
export class Deducibles {
    @PrimaryGeneratedColumn()
    idDeducible:number

    @Column({type: "varchar", length: 505})
    nomDeducible:string
}
