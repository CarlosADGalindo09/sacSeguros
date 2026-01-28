import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity()
export class Estados {
    @PrimaryGeneratedColumn()
    idEstado:number

    @Column({type: "varchar", length: 205})
    nomEstado:string
}