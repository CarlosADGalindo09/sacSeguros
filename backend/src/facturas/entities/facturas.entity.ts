import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm'

@Entity()
export class Facturas {
    
    @PrimaryGeneratedColumn()
    idFactura!:number

    @Column({type:'int',nullable: true})
    idTipoF!:number | null

    @Column({type:'int'})
    idClienteF!:number

    @Column({type:'varchar', length:25,nullable: true})
    serieLocalF!:string | null

    @Column({type:'varchar', length:10,nullable: true})
    folioLocalF!:string | null

    @Column({type:'datetime',nullable: true})
    fechaFacturaF!:string | null

    @Column({type:'int',nullable: true})
    idFormaPagoF!:number | null

    @Column({type:'varchar', length:10,nullable: true})
    metodoPagoF!:string | null

    @Column({ type:'decimal',precision: 15,scale: 2})
    subtotalF!:number

    @Column({ type:'decimal',precision: 15,scale: 2})
    ivaF!:number

    @Column({ type:'decimal',precision: 15,scale: 2})
    totalF!:number

    @Column({ type:'decimal',precision: 15,scale: 2})
    abonadoF!:number

    @Column({ type:'decimal',precision: 15,scale: 2})
    restaF!:number

    @Column({type:'int',nullable: true})
    idClaveProductoF!:number | null

    @Column({type:'varchar',length:55,nullable: true})
    uuidF!:string | null

    @Column({type:'datetime',nullable: true})
    fechaTimbradoF!:string | null

    @Column({type:'varchar',length:55,nullable: true})
    certificadoSatF!:string | null

    @Column({type:'varchar',length:55,nullable: true})
    certificadoEmisorF!:string | null

    @Column({type:'varchar',length:505,nullable: true})
    selloCfdiF!:string | null

    @Column({type:'varchar',length:505,nullable: true})
    selloSatF!:string | null

    @Column({type:'varchar',length:1005,nullable: true})
    cadenaOriginalF!:string | null

    @Column({type:'varchar',length:1005,nullable: true})
    qrDataF!:string | null

    @Column({type:'varchar',length:15,nullable: true})
    objetoImpF!:string | null

    @Column({type:'varchar',length:10,nullable: true})
    lugarExpedicionF!:string | null

    @Column({type: 'longtext',nullable: true})
    xmlF!: string | null

    @Column({type:'int',nullable: true, default: 0})
    idComplementoPagoF!:number | null

    @Column({type:'int',nullable: true, default: 0})
    numParcialidadF!:number | null

    @Column({ type: 'datetime', default: () => '(CURRENT_TIMESTAMP)' })
    fechaAltaF!:string    

    @Column({type:'int'})
    idEstatusF!:number

    @Column({type: 'boolean', default: false})
    isFijoF!:boolean

}
