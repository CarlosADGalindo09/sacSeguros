import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity()
export class Comisiones {
    @PrimaryGeneratedColumn()
    idComision!: number;

    @Column({type:'varchar',length:35})
    nomComisionC!:string;

    @Column({type:'int'})
    idMonedaC!: number;

    @Column({ type: "float"})
    comisionContenedorSecoC!:number;

    @Column()
    porcentajeContenedorSecoC!:boolean;

    @Column({ type: "float"})
    comisionContenedorRefrigeradoC!:number;

    @Column()
    porcentajeContenedorRefrigeradoC!:boolean;

    @Column({ type: "float"})
    comisionContenedorIsotanqueC!:number;

    @Column()
    porcentajeContenedorIsotanqueC!:boolean;

    @Column({type: 'int', default: 1})
    idEstatusC!:number;
}
