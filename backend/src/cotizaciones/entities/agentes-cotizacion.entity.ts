import { Column, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

//CATALOGO DE AGENTES ASOCIADOS QUE SE CAPTURAN EN LAS COTIZACIONES. GUARDA LOS DATOS DE CONTACTO PARA NO
//VOLVER A ESCRIBIRLOS. ES INDEPENDIENTE DEL MODULO DE CLIENTES: SOLO GUARDA LA REFERENCIA (idClienteAC)
//CUANDO EL AGENTE ES UN CLIENTE REGISTRADO, NUNCA MODIFICA LA TABLA clientes
@Entity()
@Index(['idClienteBaseAC', 'idClienteAC'])
@Index(['idClienteBaseAC', 'nomAgenteAC'])
export class AgentesCotizacion {
    @PrimaryGeneratedColumn()
    idAgenteCotizacion!: number

    //AMBITO DEL REGISTRO: 0 = PERSONAL INTERNO (COMPARTIDO ENTRE TODOS); >0 = CLIENTE BASE DEL USUARIO PERFIL 3,
    //ASI EL PERSONAL DE UN CLIENTE SOLO VE Y ACTUALIZA SUS PROPIOS AGENTES
    @Column({ type: 'int', default: 0 })
    idClienteBaseAC!: number

    //CLIENTE REGISTRADO AL QUE CORRESPONDE (NULL = AGENTE CAPTURADO MANUALMENTE)
    @Column({ type: 'int', nullable: true })
    idClienteAC!: number | null

    @Column({ type: 'varchar', length: 105 })
    nomAgenteAC!: string

    @Column({ type: 'varchar', length: 105, nullable: true })
    contactoAC!: string | null

    @Column({ type: 'varchar', length: 15, nullable: true })
    telefonoAC!: string | null

    @Column({ type: 'varchar', length: 105, nullable: true })
    correoAC!: string | null

    //ULTIMO USUARIO QUE LO CREO O ACTUALIZO
    @Column({ type: 'int' })
    idUsuarioAC!: number

    @Column({ type: 'int', default: 1 })
    idEstatusAC!: number
}
