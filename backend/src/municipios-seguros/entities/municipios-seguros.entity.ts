import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity()
export class MunicipiosSeguros {
    @PrimaryGeneratedColumn()
    idMunicipio:number

    @Column({type:'int'})
    idEstadoM:number

    @Column({type: 'varchar', length: 205})
    nomMunicipio:string
}