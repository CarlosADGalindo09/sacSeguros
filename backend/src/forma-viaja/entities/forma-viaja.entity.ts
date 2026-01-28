import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity()
export class FormaViaja {
    @PrimaryGeneratedColumn()
    idFormaViaja:number

    @Column({type: "varchar", length: 25})
    nomFormaViaja:string

    @Column({type:'int',default:1})
    idEstatusFV:number
}
