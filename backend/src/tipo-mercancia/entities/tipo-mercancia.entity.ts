import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity()
export class TipoMercancia {
    @PrimaryGeneratedColumn()
    idTipoMercancia:number

    @Column({type: "varchar", length: 55})
    nomTipoMercancia:string
}
