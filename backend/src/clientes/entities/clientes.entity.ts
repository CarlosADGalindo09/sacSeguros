import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity()
export class Clientes {
    @PrimaryGeneratedColumn()
    idCliente: number;

    @Column({type:'int'})
    idClienteBaseC:number; 

    @Column({type:'varchar',length:65})
    nomCliente:string;

    @Column({type:'varchar',length:15})
    rfcC:string;

    @Column({type:'int'})
    idRegimenFiscalC:number;

    @Column({type:'int'})
    idFormaPagoC:number;

    @Column({type:'varchar',length:55})
    correoC:string;

    @Column({type:'varchar',length:10})
    codigoPostalC:string;

    @Column({type:'varchar',length:255})
    paisC:string;

    @Column({type:'varchar',length:255})
    estadoC:string;

    @Column({type:'varchar',length:255})
    municipioC:string;

    @Column({type:'varchar',length:65})
    coloniaC:string;

    @Column({type:'varchar',length:65})
    calleC:string;

    @Column({type:'varchar',length:55})
    numExteriorC:string;

    @Column({type:'varchar',length:55})
    numInteriorC:string;

    @Column({type:'int'})
    diasVencimientoC:number;

    @Column({ type: "float"})
    cuotaBasicaNormalC:number;

    @Column({ type: "float"})
    cuotaBasicaVariosC:number;

    @Column({ type: "float"})
    cuotaBasicaMotoC:number;

    @Column({ type: "float"})
    cuotaBasicaVidrioC:number;

    @Column({ type: "float"})
    cuotaBasicaMineralesC:number;

    @Column({ type: "float"})
    cuotaTodoRiesgoNormalC:number;

    @Column({ type: "float"})
    cuotaTodoRiesgoVariosC:number;

    @Column({ type: "float"})
    cuotaTodoRiesgoMotoC:number;

    @Column({ type: "float"})
    cuotaTodoRiesgoVidrioC:number;

    @Column({ type: "float"})
    cuotaTodoRiesgoMineralesC:number;

    @Column({ type: "float"})
    cuotaContenedorSecoUnoC:number;

    @Column({ type: "float"})
    cuotaContenedorSecoDosC:number;

    @Column({ type: "float"})
    cuotaContenedorRefrigeradoC:number;

    @Column({ type: "float"})
    cuotaContenedorUnoC:number;

    @Column({ type: "float"})
    cuotaContenedorDosC:number;

    @Column()
    calculoCuotaBasica:boolean;

    @Column()
    defaultC:boolean;

    @Column({type: 'int', default: 1})
    idEstatusC:number;

    @Column({type:'int'})
    idUsuarioC:number;
}
