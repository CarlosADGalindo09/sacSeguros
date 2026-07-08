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
    cuotaTodoRiesgoNormalD:number;

    @Column({ type: "float"})
    costoMinimoBasicaD:number;

    @Column({ type: "float"})
    costoMinimoTodoRiesgoD:number;

    @Column({type: 'int', default: 1})
    idEstatusD:number;
}


