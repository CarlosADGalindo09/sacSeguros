import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity()
export class Distribuidores {
    @PrimaryGeneratedColumn()
    idDistribuidor!: number;

    @Column({type:'varchar',length:65})
    nomDistribuidor!:string;

    @Column({ type: "float"})
    cuotaAsignadaD!:number;

    @Column({ type: "float"})
    costoMinimoSafelinkD!:number;

    @Column({type: 'int', default: 1})
    idEstatusD!:number;
}


