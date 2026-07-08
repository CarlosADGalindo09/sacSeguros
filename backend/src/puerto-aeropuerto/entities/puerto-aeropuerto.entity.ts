import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity()
export class PuertoAeropuerto {
    @PrimaryGeneratedColumn()
    idPuertoAeropuerto:number

    @Column({type: 'varchar', length: 205})
    nomPuertoAeropuerto:string

    @Column({type:'int'})
    idModalidadPA: number;
}
