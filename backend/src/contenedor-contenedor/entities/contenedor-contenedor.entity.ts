import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity()
export class ContenedorContenedor {
    @PrimaryGeneratedColumn()
    idContenedorSeguroCon?:number;

    @Column({type: 'int'})
    idSeguroCSC:number;

    @Column({type:'varchar',length:65})
    numGuiaCSC?:string;

    @Column({type:'varchar',length:25})
    numContenedorCSC:string;

    @Column({type: 'int'})
    idContenedorCSC:number;

    @Column({ type: "date"})
    fechaCoberturaCSC:string;

    @Column({ type: "time"})
    horaCoberturaCSC:string;

    @Column({ type: "date"})
    fechaLlegadaCSC:string;

    @Column({type: 'int'})
    idEstadoOrigenCoberturaCSC: number;  //Este

    @Column({type: 'int'})
    idEstadoDestinoCoberturaCSC: number;  //Este

    @Column({type: 'int'})
    idMunicipioOrigenCoberturaCSC: number;  //Este

    @Column({type: 'int'})
    idMunicipioDestinoCoberturaCSC: number;  //Este

    @Column({type: 'int'})
    medidaSeguridadCSC: number;   //libre/couta

    @Column({type:'varchar',length:505})
    observacionCSC?:string;

    @Column({type: 'int'})
    idUsuarioCSC:number;
}
