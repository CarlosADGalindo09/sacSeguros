import { Column, Entity, PrimaryGeneratedColumn } from "typeorm"

@Entity()
export class CertificadoSeguro {
    @PrimaryGeneratedColumn()
    idCertificadoSeguro!: number

    @Column({type:'int'})
    idSeguroCS!:number 

    @Column({type:'int'})
    idUsuarioCS!:number

    @Column({type:'varchar',length:35,nullable:true})
    certificadoUnoCS!:string | null

    @Column({type: "varchar", length: 255,nullable:true})
    urlArchivoUnoCS!:string | null

    @Column({type:'varchar',length:35,nullable:true})
    certificadoDosCS!:string | null

    @Column({type: "varchar", length: 255,nullable:true})
    urlArchivoDosCS!:string | null

    @Column({type:'varchar',length:35,nullable:true})
    certificadoTresCS!:string | null

    @Column({type: "varchar", length: 255,nullable:true})
    urlArchivoTresCS!:string | null

    @Column({type:'varchar',length:65,nullable:true})
    facturaCS!:string | null

    @Column({type: "varchar", length: 255,nullable:true})
    urlFacturaCS!:string | null

    @Column({type: "varchar", length: 255,nullable:true})
    urlXmlCS!:string | null

    @Column({type: "varchar", length: 255,nullable:true})
    motivoCS!:string | null

    @Column({ type: "datetime",nullable:true})
    fechaSubioCertificadoCS?:string | null

    @Column({ type: "datetime", default: () => '(CURRENT_TIMESTAMP)' })
    fechaAltaCS!:string

    @Column({type: 'int'})
    idEstatusCS!:number
}
