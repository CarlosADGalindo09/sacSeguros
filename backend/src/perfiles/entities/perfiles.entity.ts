import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity()
export class Perfiles {
    @PrimaryGeneratedColumn()
    idPerfil!:number

    @Column({type: 'varchar', length: 50})
    nomPerfil!:string

    @Column({type: 'varchar', length: 150, nullable: true})
    descripcionPerfil!:string | null

    //LISTA DE CLAVES DE MODULOS (RUTAS DEL FRONTEND) A LAS QUE TIENE ACCESO EL PERFIL
    @Column({type: 'simple-json', nullable: true})
    permisosPerfil!:string[] | null

    //LOS PERFILES DEL SISTEMA (1, 2 Y 3) NO SE PUEDEN ELIMINAR NI RENOMBRAR
    @Column({type: 'boolean', default: false})
    esSistemaPerfil!:boolean

    @Column({type: 'int', default: 1})
    idEstatusPerfil!:number
}
