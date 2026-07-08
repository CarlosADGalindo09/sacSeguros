import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity()
export class Proceso {
    @PrimaryGeneratedColumn()
    idProceso!:number

    @Column({type: "date"})
    fechaProceso!:string
}
