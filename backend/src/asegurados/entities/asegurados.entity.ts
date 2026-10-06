import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity()
export class Asegurados {
    
    @PrimaryGeneratedColumn()
    idAsegurado!: number;

    @Column({type:'varchar',length:55})
    nomAsegurado!:string;

    @Column({type:'boolean'})
    isDefaultA!:boolean;
}
