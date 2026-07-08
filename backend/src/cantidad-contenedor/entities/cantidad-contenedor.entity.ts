import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity()
export class CantidadContenedor {
    @PrimaryGeneratedColumn()
    idCantidadContenedor:number

    @Column({type: "int"})
    idProveedorCC:number;

    @Column({type: "int"})
    idTipoContenedorCC:number;

    @Column({type: "int"})
    idMonedaCC:number;

    @Column({type: "float"})
    sumaAseguradaCC:number;
}
