import { Column, Entity, PrimaryGeneratedColumn } from "typeorm"

@Entity()
export class Transportes {
    @PrimaryGeneratedColumn()
    idTransporte:number

    @Column({type: "varchar", length: 25})
    nomTransporte:string
}
