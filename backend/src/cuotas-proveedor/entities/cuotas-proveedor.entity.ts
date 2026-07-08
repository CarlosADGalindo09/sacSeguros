import {Column, Entity, PrimaryGeneratedColumn } from "typeorm"

@Entity()
export class CuotasProveedor {
    @PrimaryGeneratedColumn()
    idCuotaProveedor!:number

    @Column({type:"varchar", length:55})
    nomCuotaProveedor!:string

    @Column({type:"float"})
    cuotaBasicaNormalProvCP!:number

    @Column({type:"float"})
    cuotaTodoRiesgoNormalProvCP!:number

    @Column({type:"float"})
    cuotaExpedicionNormalProvCP!:number

    @Column({type:"float"})
    cuotaBasicaVariosProvCP!:number

    @Column({type:"float"})
    cuotaTodoRiesgoVariosProvCP!:number

    @Column({type:"float"})
    cuotaExpedicionVariosProvCP!:number

    @Column({type:"float"})
    cuotaBasicaMotoProvCP!:number

    @Column({type:"float"})
    cuotaTodoRiesgoMotoProvCP!:number

    @Column({type:"float"})
    cuotaExpedicionMotoProvCP!:number

    @Column({type:"float"})
    cuotaBasicaVidrioProvCP!:number

    @Column({type:"float"})
    cuotaTodoRiesgoVidrioProvCP!:number

    @Column({type:"float"})
    cuotaExpedicionVidrioProvCP!:number

    @Column({type:"float"})
    cuotaBasicaMineralesProvCP!:number

    @Column({type:"float"})
    cuotaTodoRiesgoMineralesProvCP!:number

    @Column({type:"float"})
    cuotaExpedicionMineralesProvCP!:number

    @Column({type:"float"})
    cuotaContenedoresProvCP!:number

    @Column({type:"float"})
    cuotaExpedicionContenedoresProvCP!:number

    @Column({type:"float"})
    costoContenedorSecoUnoProvCP!:number

    @Column({type:"float"})
    costoContenedorSecoDosProvCP!:number

    @Column({type:"float"})
    costoContenedorRefrigeradoProvCP!:number

    @Column({type:"float"})
    cuotaMinimaCargaProvCP!:number
}
