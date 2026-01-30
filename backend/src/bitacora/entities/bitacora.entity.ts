import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity()
export class Bitacora {
    @PrimaryGeneratedColumn()
    idBitacora:number

    @Column({type:'int'})
    idUsuarioB:number

    @Column({type:'varchar',length:55})
    nomTablaB:string

    @Column({type:'int'})
    idAccionB:number

    @Column({type:'int'})
    idRegistroB:number

    @Column({ type: "date", default: () => '(CURRENT_DATE)' })
    fechaB:string

    @Column({ type: "time", default: () => '(CURRENT_TIME)' })
    horaB:string
}
