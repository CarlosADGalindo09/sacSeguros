import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity()
export class Comisiones {
    @PrimaryGeneratedColumn()
    idComision: number;

    @Column({type:'varchar',length:35})
    nomComisionC:string;

    @Column({type:'int'})
    idMonedaC: number;

    @Column({ type: "float"})
    comisionContenedorSecoUnoC:number;

    @Column()
    porcentajeContenedorSecoUnoC:boolean;

    @Column({ type: "float"})
    comisionContenedorSecoDosC:number;

    @Column()
    porcentajeContenedorSecoDosC:boolean;

    @Column({ type: "float"})
    comisionContenedorRefrigerado:number;

    @Column()
    porcentajeContenedorRefrigerado:boolean;

    @Column({type: 'int', default: 1})
    idEstatusC:number;
}
