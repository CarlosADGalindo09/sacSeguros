import { Index, Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

//BD-10: INDICES RESPALDADOS POR CONSULTAS REALES (06_AUDITORIA_BASE_DE_DATOS.md). synchronize: false = INDICE MANUAL: TYPEORM NO LO CREA NI LO
//BORRA AL ARRANCAR. SE CREA CON backend/sql/fase3/02_indices.sql (AHI ESTAN SUS COLUMNAS) DESPUES DE REVISAR EXPLAIN CON VOLUMEN REAL.
//SIN DECLARARLOS AQUI, UN INDICE CREADO A MANO SE BORRARIA EN EL SIGUIENTE ARRANQUE.
@Index('IDX_facturas_cliente_estatus', { synchronize: false }) //COLUMNAS: 'idClienteF', 'idEstatusF'
@Entity()
export class Facturas {
  @PrimaryGeneratedColumn()
  idFactura!: number;

  @Column({ type: 'int', nullable: true })
  idTipoF!: number | null;

  @Column({ type: 'int' })
  idClienteF!: number;

  @Column({ type: 'varchar', length: 25, nullable: true })
  serieLocalF!: string | null;

  @Column({ type: 'varchar', length: 10, nullable: true })
  folioLocalF!: string | null;

  @Column({ type: 'datetime', nullable: true })
  fechaFacturaF!: string | null;

  @Column({ type: 'int', nullable: true })
  idFormaPagoF!: number | null;

  @Column({ type: 'varchar', length: 10, nullable: true })
  metodoPagoF!: string | null;

  @Column({ type: 'decimal', precision: 15, scale: 2 })
  subtotalF!: number;

  @Column({ type: 'decimal', precision: 15, scale: 2 })
  ivaF!: number;

  @Column({ type: 'decimal', precision: 15, scale: 2 })
  totalF!: number;

  @Column({ type: 'decimal', precision: 15, scale: 2 })
  abonadoF!: number;

  @Column({ type: 'decimal', precision: 15, scale: 2 })
  restaF!: number;

  @Column({ type: 'int', nullable: true })
  idClaveProductoF!: number | null;

  @Column({ type: 'varchar', length: 55, nullable: true })
  uuidF!: string | null;

  @Column({ type: 'datetime', nullable: true })
  fechaTimbradoF!: string | null;

  @Column({ type: 'varchar', length: 55, nullable: true })
  certificadoSatF!: string | null;

  @Column({ type: 'varchar', length: 55, nullable: true })
  certificadoEmisorF!: string | null;

  @Column({ type: 'varchar', length: 505, nullable: true })
  selloCfdiF!: string | null;

  @Column({ type: 'varchar', length: 505, nullable: true })
  selloSatF!: string | null;

  @Column({ type: 'varchar', length: 1005, nullable: true })
  cadenaOriginalF!: string | null;

  @Column({ type: 'varchar', length: 1005, nullable: true })
  qrDataF!: string | null;

  @Column({ type: 'varchar', length: 15, nullable: true })
  objetoImpF!: string | null;

  @Column({ type: 'varchar', length: 10, nullable: true })
  lugarExpedicionF!: string | null;

  @Column({ type: 'longtext', nullable: true })
  xmlF!: string | null;

  @Column({ type: 'int', nullable: true, default: 0 })
  numParcialidadF!: number | null;

  @Column({ type: 'datetime', default: () => '(CURRENT_TIMESTAMP)' })
  fechaAltaF!: string;

  @Column({ type: 'int' })
  idEstatusF!: number;

  @Column({ type: 'int', default: 0 })
  idMotivoCancelacionF!: number;

  @Column({ type: 'boolean', default: false })
  isFijoF!: boolean;

  //SEGUROS: SE GENERO DESDE SOLICITUDES DE SEGURO. LIBRE: CONCEPTOS CAPTURADOS (VER factura_conceptos)
  @Column({ type: 'varchar', length: 10, default: 'SEGUROS' })
  origenF!: string;

  //TEXTO QUE SE IMPRIME EN EL PDF (SOLO FACTURAS LIBRES; LAS DE SEGUROS LO ARMAN CON LOS CERTIFICADOS)
  @Column({ type: 'varchar', length: 1000, nullable: true })
  mensajePdfF!: string | null;

  //RETENCIONES (totalF = subtotalF + ivaF - retIvaF - retIsrF)
  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  retIvaF!: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  retIsrF!: number;
}
