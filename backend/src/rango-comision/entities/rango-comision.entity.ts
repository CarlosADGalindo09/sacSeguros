import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity()
export class RangoComision {
    @PrimaryGeneratedColumn()
    idRangoComision?: number;

    @Column({type:'int'})
    idComisionRC?: number;

    @Column({type:'int'})
    idTipoSeguroRC!: number;
    
    @Column({ type: "float"})
    vendidoUnoRC?:number;
    
    @Column({ type: "float"})
    vendidoDosRC?:number;
    
    @Column({ type: "float"})
    comisionRangoRC?:number;

    @Column({ type: "boolean"})
    isPorcentajeRangoRC?:boolean;

    @Column({type:'int'})
    idUsuarioRC?:number;
}
