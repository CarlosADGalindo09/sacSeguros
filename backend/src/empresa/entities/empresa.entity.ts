import { Column, Entity, PrimaryColumn } from "typeorm";

@Entity()
export class Empresa {
    @PrimaryColumn()
    idEmpresa:number

    @Column({type: "varchar", length: 205})
    razonSocialE:string

    @Column({type: "varchar", length: 20})
    rfcE:string

    @Column({type:'varchar',length:10})
    codigoPostalE:string;

    @Column({type:'varchar',length:55})
    estadoE:string;

    @Column({type:'varchar',length:55})
    municipioE:string;

    @Column({type: "varchar", length: 105})
    coloniaE:string

    @Column({type: "varchar", length: 105})
    calleE:string

    @Column({type: "varchar", length: 25})
    numeroExtE:string

    @Column({type: "varchar", length: 25,nullable:true})
    numeroIntE?:string

    @Column({type: "varchar", length: 255,nullable:true})
    imgLogoE:string

    @Column({ type: "float"})
    cuotaMinimaBasicaSacE:number;

    @Column({ type: "float"})
    cuotaMinimaBasicaEspecialSacE:number;

    @Column({ type: "float"})
    cuotaMinimaTodoRiesgoSacE:number;

    @Column({ type: "float"})
    cuotaMinimaTodoRiesgoEspecialSacE:number;

    @Column({ type: "float"})
    cuotaContenedorSecoUnoSacE:number;

    @Column({ type: "float"})
    cuotaContenedorSecoDosSacE:number;

    @Column({ type: "float"})
    cuotaContenedorRefrigeradoSacE:number;

    @Column({ type: "float"})
    cuotaIvaE:number;
}
