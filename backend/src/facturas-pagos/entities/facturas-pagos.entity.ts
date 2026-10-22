import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm'

@Entity()
export class FacturasPagos {
    
    @PrimaryGeneratedColumn()
    idFacturasPagos!:number

    @Column({type:'int'})
    idFacturaFP!:number

    @Column({type:'int'})
    idComplementoPagoFP!:number

    @Column({ type:'decimal',precision: 15,scale: 2})
    pagoFP!:number

    @Column({ type: 'datetime', default: () => '(CURRENT_TIMESTAMP)' })
    fechaAltaFP!:string

}
