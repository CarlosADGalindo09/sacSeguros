import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity()
export class DistribuidorCliente {
    @PrimaryGeneratedColumn()
    idDistribuidorCliente:number

    @Column({type: "int"})
    idClienteDC:number

    @Column({type: "int"})
    idDistribuidorDC:number
}
