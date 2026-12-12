import { Column, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

//RENGLONES DE UNA FACTURA DE CONCEPTOS LIBRES (origenF = 'LIBRE').
//LAS FACTURAS DE SEGUROS NO TIENEN RENGLONES: USAN idClaveProductoF Y LOS TOTALES DE facturas
@Entity('factura_conceptos')
export class FacturaConceptos {
  @PrimaryGeneratedColumn()
  idFacturaConcepto!: number;

  @Index()
  @Column({ type: 'int' })
  idFacturaFC!: number;

  @Column({ type: 'int' })
  idClaveProductoFC!: number;

  //COPIA DE LA CLAVE SAT AL MOMENTO DE CAPTURAR: SI DESPUES CAMBIA EL CATALOGO, LA FACTURA NO CAMBIA
  @Column({ type: 'varchar', length: 25 })
  claveProdServFC!: string;

  @Column({ type: 'varchar', length: 25 })
  claveUnidadFC!: string;

  @Column({ type: 'varchar', length: 55 })
  unidadFC!: string;

  @Column({ type: 'varchar', length: 1000 })
  descripcionFC!: string;

  @Column({ type: 'decimal', precision: 18, scale: 6 })
  cantidadFC!: number;

  @Column({ type: 'decimal', precision: 18, scale: 6 })
  valorUnitarioFC!: number;

  //CANTIDAD x VALOR UNITARIO (SIN IVA)
  @Column({ type: 'decimal', precision: 15, scale: 2 })
  importeFC!: number;

  //'0.16', '0.08', '0' O 'EXENTO'
  @Column({ type: 'varchar', length: 10 })
  tasaIvaFC!: string;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  ivaFC!: number;

  @Column({ type: 'decimal', precision: 8, scale: 6, default: 0 })
  tasaRetIvaFC!: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  retIvaFC!: number;

  @Column({ type: 'decimal', precision: 8, scale: 6, default: 0 })
  tasaRetIsrFC!: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  retIsrFC!: number;
}
