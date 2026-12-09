import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity()
export class Transportistas {
    @PrimaryGeneratedColumn()
    idTransportista!:number

    @Column({type: "varchar", length: 65})
    nomTransportista!:string

    //INDICA SI LA LINEA TRANSPORTISTA NECESITA MONITOREO ESPECIALIZADO
    @Column({type: 'boolean', default: false})
    isMonitoreoEspecializadoT!:boolean

    @Column({type:'int',default:1})
    idEstatusT!:number
}
