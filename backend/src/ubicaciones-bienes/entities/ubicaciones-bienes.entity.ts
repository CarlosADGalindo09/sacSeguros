import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity()
export class UbicacionesBienes {
    @PrimaryGeneratedColumn()
    idUbicacionBien:number

    @Column({type: 'varchar', length: 105})
    nomUbicacionBien:string
}
