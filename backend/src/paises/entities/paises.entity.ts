import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity()
export class Paises {
    @PrimaryGeneratedColumn()
    idPais:number

    @Column({type: "varchar", length: 15})
    clavePais:string

    @Column({type: "varchar", length: 205})
    nomPais:string

    @Column({type: 'int'})
    excluidoProveedorUno: number;
}
