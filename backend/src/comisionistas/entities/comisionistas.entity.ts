import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity()
export class Comisionistas {
    @PrimaryGeneratedColumn()
    idComisionista: number;

    @Column({type:'varchar',length:65})
    nomComisionista: string;

    @Column({type: 'int', default: 1})
    idEstatusC:number;
}
