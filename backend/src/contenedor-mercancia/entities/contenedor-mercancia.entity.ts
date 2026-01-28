import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity()
export class ContenedorMercancia {
    @PrimaryGeneratedColumn()
    idContenedorSeguroMer:number;

    @Column({type: 'int'})
    idSeguroCSM:number;

    @Column({type:'varchar',length:25})
    numContenedorCSM:string;

    @Column({type: 'int'})
    idContenedorCSM:number;

    @Column({type: 'int'})
    idUsuarioCSM:number;
}
