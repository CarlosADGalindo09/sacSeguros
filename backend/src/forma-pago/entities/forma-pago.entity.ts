import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity()
export class FormaPago {
    @PrimaryGeneratedColumn()
    idFormaPago:number

    @Column({type: "varchar", length: 15})
    claveFormaPago:string

    @Column({type: "varchar", length: 35})
    nomFormaPago:string
}
