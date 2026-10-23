import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity()
export class Bitacora {
    @PrimaryGeneratedColumn()
    idBitacora:number

    //0 CUANDO NO SE IDENTIFICO AL USUARIO (EJ. INTENTO DE LOGIN CON UN CORREO QUE NO EXISTE)
    @Column({type:'int'})
    idUsuarioB:number

    @Column({type:'varchar',length:55})
    nomTablaB:string

    @Column({type:'int'})
    idAccionB:number

    @Column({type:'int'})
    idRegistroB:number

    @Column({ type: "date", default: () => '(CURRENT_DATE)' })
    fechaB:string

    @Column({ type: "time", default: () => '(CURRENT_TIME)' })
    horaB:string

    //LOS SIGUIENTES CAMPOS SON NULOS EN LOS REGISTROS ANTERIORES A LA BITACORA DETALLADA

    //TEXTO LEGIBLE DE LO QUE SE HIZO
    @Column({type:'varchar',length:500,nullable:true})
    descripcionB:string | null

    //JSON CON LOS DATOS ENVIADOS (SIN CONTRASEÑAS NI TOKENS)
    @Column({type:'longtext',nullable:true})
    detalleB:string | null

    @Column({type:'varchar',length:60,nullable:true})
    ipB:string | null

    //NAVEGADOR Y SISTEMA OPERATIVO (EJ. "Chrome 141 · Windows")
    @Column({type:'varchar',length:120,nullable:true})
    navegadorB:string | null

    //METODO Y RUTA DE LA PETICION (EJ. "PATCH /api/usuarios/5")
    @Column({type:'varchar',length:255,nullable:true})
    rutaB:string | null

    //EXITO O ERROR
    @Column({type:'varchar',length:10,nullable:true})
    resultadoB:string | null
}
