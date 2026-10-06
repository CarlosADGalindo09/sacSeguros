import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity()
export class Comodities {
    @PrimaryGeneratedColumn()
    idComodity!:number

    @Column({type: "varchar", length: 205})
    nomComodity!:string
    
    @Column({type: "boolean"})
    isCargaDeducible!:boolean;
}
