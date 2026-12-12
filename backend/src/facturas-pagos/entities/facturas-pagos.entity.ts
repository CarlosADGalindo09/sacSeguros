import { Index, Column, Entity, PrimaryGeneratedColumn } from 'typeorm'

//BD-10: INDICES RESPALDADOS POR CONSULTAS REALES (06_AUDITORIA_BASE_DE_DATOS.md). synchronize: false = INDICE MANUAL: TYPEORM NO LO CREA NI LO
//BORRA AL ARRANCAR. SE CREA CON backend/sql/fase3/02_indices.sql (AHI ESTAN SUS COLUMNAS) DESPUES DE REVISAR EXPLAIN CON VOLUMEN REAL.
//SIN DECLARARLOS AQUI, UN INDICE CREADO A MANO SE BORRARIA EN EL SIGUIENTE ARRANQUE.
@Index('IDX_facturas_pagos_factura', { synchronize: false }) //COLUMNAS: 'idFacturaFP'
@Index('IDX_facturas_pagos_complemento', { synchronize: false }) //COLUMNAS: 'idComplementoPagoFP'
@Entity()
export class FacturasPagos {
    
    @PrimaryGeneratedColumn()
    idFacturasPagos!:number

    @Column({type:'int'})
    idFacturaFP!:number

    @Column({type:'int'})
    idComplementoPagoFP!:number

    @Column({ type:'decimal',precision: 15,scale: 2})
    pagoFP!:number

    @Column({ type: 'datetime', default: () => '(CURRENT_TIMESTAMP)' })
    fechaAltaFP!:string

}
