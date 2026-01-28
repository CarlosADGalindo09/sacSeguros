import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity()
export class ComisionistaCliente {
    @PrimaryGeneratedColumn()
    idComisionistaCliente:number

    @Column({type: "int"})
    idClienteCC:number

    @Column({type: "int"})
    idComisionistaCC:number

    @Column({type: "int"})
    idEsquemaComisionCC:number
}
