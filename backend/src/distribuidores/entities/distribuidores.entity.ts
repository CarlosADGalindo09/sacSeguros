import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity()
export class Distribuidores {
    @PrimaryGeneratedColumn()
    idDistribuidor: number;

    @Column({type:'varchar',length:65})
    nomDistribuidor:string;

    @Column({ type: "float"})
    cuotaBasicaNormalD:number;

    @Column({ type: "float"})
    cuotaBasicaVariosD:number;

    @Column({ type: "float"})
    cuotaBasicaMotoD:number;

    @Column({ type: "float"})
    cuotaBasicaVidrioD:number;

    @Column({ type: "float"})
    cuotaBasicaMineralesD:number;

    @Column({ type: "float"})
    cuotaTodoRiesgoNormalD:number;

    @Column({ type: "float"})
    cuotaTodoRiesgoVariosD:number;

    @Column({ type: "float"})
    cuotaTodoRiesgoMotoD:number;

    @Column({ type: "float"})
    cuotaTodoRiesgoVidrioD:number;

    @Column({ type: "float"})
    cuotaTodoRiesgoMineralesD:number;

    @Column({type: 'int', default: 1})
    idEstatusD:number;
}
