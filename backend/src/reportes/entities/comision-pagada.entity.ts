import { Column, Entity, PrimaryGeneratedColumn, Unique } from 'typeorm';

//COMISION YA PAGADA. GUARDA LOS DATOS DEL MOMENTO DEL PAGO PARA QUE EL HISTORIAL NO CAMBIE SI DESPUES
//CAMBIAN LAS CUOTAS, LOS NOMBRES O LAS ASIGNACIONES. EL UNIQUE IMPIDE PAGAR DOS VECES LA MISMA COMISION
@Entity('comision_pagada')
@Unique('UQ_comision_pagada_seguro_beneficiario', [
  'idSeguroCP',
  'tipoBeneficiarioCP',
  'idBeneficiarioCP',
])
export class ComisionPagada {
  @PrimaryGeneratedColumn()
  idComisionPagada!: number;

  @Column({ type: 'int' })
  idSeguroCP!: number;

  //distribuidor | comisionista
  @Column({ type: 'varchar', length: 15 })
  tipoBeneficiarioCP!: string;

  @Column({ type: 'int' })
  idBeneficiarioCP!: number;

  @Column({ type: 'varchar', length: 65 })
  nomBeneficiarioCP!: string;

  @Column({ type: 'decimal', precision: 15, scale: 2 })
  montoComisionCP!: number;

  @Column({ type: 'int' })
  idClienteCP!: number;

  @Column({ type: 'varchar', length: 65 })
  nomClienteCP!: string;

  @Column({ type: 'varchar', length: 15 })
  rfcClienteCP!: string;

  @Column({ type: 'varchar', length: 65, nullable: true })
  nomClienteBaseCP!: string | null;

  @Column({ type: 'int' })
  idTipoSolicitudCP!: number;

  @Column({ type: 'varchar', length: 30 })
  tipoSolicitudCP!: string;

  @Column({ type: 'varchar', length: 30, nullable: true })
  tipoContenedorCP!: string | null;

  @Column({ type: 'varchar', length: 105, nullable: true })
  numOperacionCP!: string | null;

  @Column({ type: 'varchar', length: 105, nullable: true })
  numSeguridadCP!: string | null;

  @Column({ type: 'datetime' })
  fechaCertificadoCP!: string;

  @Column({ type: 'decimal', precision: 15, scale: 2 })
  subtotalClienteCP!: number;

  @Column({ type: 'decimal', precision: 15, scale: 2 })
  subtotalProveedorCP!: number;

  //USUARIO QUE PROCESO EL PAGO Y CUANDO
  @Column({ type: 'int' })
  idUsuarioCP!: number;

  @Column({ type: 'datetime' })
  fechaPagoCP!: Date;
}
