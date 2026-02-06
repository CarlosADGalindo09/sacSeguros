import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity()
export class Mercancias {
    @PrimaryGeneratedColumn()
    idMercancia:number

    @Column({type: "varchar", length: 255})
    nomMercancia:string

    @Column({type:'int'})
    idTipoMercanciaM:number

    @Column({type:'int',default:1})
    idEstatusM:number
}