import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity()
export class Municipios {
    @PrimaryGeneratedColumn()
    idMunicipio:number

    @Column({type: 'varchar', length: 205})
    nomMunicipio:string
}
