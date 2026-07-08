import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity()
export class Buques {
    @PrimaryGeneratedColumn()
    idBuque:number

    @Column({type: 'varchar', length: 205})
    nomBuque:string
}
