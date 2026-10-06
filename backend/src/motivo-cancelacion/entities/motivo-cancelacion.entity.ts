import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity()
export class MotivoCancelacion {
    @PrimaryGeneratedColumn()
    idMotivoCancelacion!:number

    @Column({type: "varchar", length: 10})
    codigoMC!:string

    @Column({type: "varchar", length: 100})
    motivoCancelacion!:string
}
