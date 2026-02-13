import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity()
export class Perfiles {
    @PrimaryGeneratedColumn()
    idPerfil:number

    @Column({type: 'varchar', length: 25})
    nomPerfil:string
}
