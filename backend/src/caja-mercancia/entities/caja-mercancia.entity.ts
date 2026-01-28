import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity()
export class CajaMercancia {
    @PrimaryGeneratedColumn()
    idCajaSeguroMer:number;

    @Column({type: 'int'})
    idSeguroCSM:number;

    @Column({type:'varchar',length:25})
    numCajaCSM:string;

    @Column({type:'varchar',length:25})
    tipoCajaCSM:string;

    @Column({type: 'int'})
    idUsuarioCSM:number;
}
