import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity()
export class Empresa {
    @PrimaryGeneratedColumn()
    idEmpresa!:number

    @Column({type:"varchar", length:205})
    razonSocialE!:string

    @Column({type:"varchar", length:20})
    rfcE!:string

    @Column({type:'varchar',length:10})
    codigoPostalE!:string;

    @Column({type:'varchar',length:305})
    estadoE!:string;

    @Column({type:'varchar',length:305})
    municipioE!:string;

    @Column({type:"varchar", length:105})
    coloniaE!:string

    @Column({type:"varchar", length:105})
    calleE!:string

    @Column({type:"varchar", length:25})
    numeroExtE!:string

    @Column({type:"varchar", length:25,nullable:true})
    numeroIntE?:string

    @Column({ type:"float"})
    cuotaMinimaBasicaSacE!:number;

    @Column({ type:"float"})
    cuotaMinimaTodoRiesgoSacE!:number;

    @Column({ type:"float"})
    cuotaContenedorSecoUnoSacE!:number;

    @Column({ type:"float"})
    cuotaContenedorSecoDosSacE!:number;

    @Column({ type:"float"})
    cuotaContenedorRefrigeradoSacE!:number;

    @Column({ type:"float"})
    costoContenedorSecoSafeSacE!:number;

    @Column({ type:"float"})
    costoContenedorRefrigeradoSafeSacE!:number;

    @Column({ type:"float"})
    costoContenedorIsotanqueSafeSacE!:number;

    @Column({ type:"float"})
    costoMinimoCargaSafeSacE!:number;

    @Column({ type:"float"})
    cuotaIvaE!:number;

    @Column({type:"varchar", length:15})
    serieE!:string

    @Column({type:"int"})
    folioE!:number
}
