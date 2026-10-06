import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity()
export class SumasAseguradasContenedor {
    @PrimaryGeneratedColumn()
    idSumaAseguradaContenedor!:number

    @Column({type: "int"})
    idTipoContenedorSAC!:number;

    @Column({type: "float"})
    sumaAseguradaSAC!:number;
}
