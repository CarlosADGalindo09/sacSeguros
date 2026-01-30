import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity()
export class TipoCambio {
    @PrimaryGeneratedColumn()
    idTipoCambio:number

    @Column()
    idMonedaTC:number

    @Column({ type: "float"})
    importeTC:number

    @Column({ type: "date", default: () => '(CURRENT_DATE)' })
    fechaAltaTC:string

    @Column()
    idUsuarioTC:number

    @Column({type:'int',default:1})
    idEstatusTC:number
}
