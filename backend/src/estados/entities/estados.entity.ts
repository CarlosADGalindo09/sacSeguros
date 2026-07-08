import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity()
export class Estados {
    @PrimaryGeneratedColumn()
    idEstado:number

    @Column({type: "int"})
    idPaisE:number;

    @Column({type: "varchar", length: 35})
    claveEstado:string

    @Column({type: "varchar", length: 205})
    nomEstado:string
}