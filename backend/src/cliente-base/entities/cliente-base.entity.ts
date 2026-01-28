import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity()
export class ClienteBase {
        
    @PrimaryGeneratedColumn()
    idClienteBase:number;

    @Column({type:'varchar',length:65})
    nomClienteBase:string;

    @Column({type: 'int', default: 1})
    idEstatusCB: number;
}
