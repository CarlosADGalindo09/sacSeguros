import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity()
export class Facturas {
    
    @PrimaryGeneratedColumn()
    idFactura!:number

    @Column({type:"int"})
    idSeguroF!:number

    @Column({type:"int"})
    idClienteF!:number

    @Column({type:"varchar", length:25})
    serieLocalF!:string

    @Column({type:"varchar", length:10})
    folioLocalF!:string

    @Column({type:'datetime'})
    fechaFacturaF!:string;

    @Column({type:'int'})
    idFormaPagoF!:number;

    @Column({type:"varchar", length:10})
    metodoPagoF!:string

    @Column({ type:"float"})
    subtotalF!:number;

    @Column({ type:"float"})
    ivaF!:number;

    @Column({ type:"float"})
    totalF!:number;

    @Column({type:'int'})
    idClaveProductoF!:number

    @Column({type:'varchar',length:55})
    uuidF!:string;

    @Column({type:'datetime'})
    fechaTimbradoF!:string;

    @Column({type:'varchar',length:55})
    certificadoSatF!:string;

    @Column({type:'varchar',length:55})
    certificadoEmisorF!:string;

    @Column({type:'varchar',length:505})
    selloCfdiF!:string;

    @Column({type:'varchar',length:505})
    selloSatF!:string;

    @Column({type:'varchar',length:1005})
    cadenaOriginalF!:string;

    @Column({type:'varchar',length:1005})
    qrDataF!:string;

    @Column({type:'varchar',length:15})
    objetoImpF!:string;

    @Column({type:'varchar',length:10})
    lugarExpedicionF!:string;

    @Column({type: 'longtext'})
    xmlF!: string;

    @Column({ type: "datetime", default: () => '(CURRENT_TIMESTAMP)' })
    fechaAltaF!:string    

    @Column({type:'int'})
    idEstatusF!:number

    @Column({type: 'int', default: 0})
    fijarF!:number

}
