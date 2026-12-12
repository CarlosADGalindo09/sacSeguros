import { Index, Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

//BD-10: INDICES RESPALDADOS POR CONSULTAS REALES (06_AUDITORIA_BASE_DE_DATOS.md). synchronize: false = INDICE MANUAL: TYPEORM NO LO CREA NI LO
//BORRA AL ARRANCAR. SE CREA CON backend/sql/fase3/02_indices.sql (AHI ESTAN SUS COLUMNAS) DESPUES DE REVISAR EXPLAIN CON VOLUMEN REAL.
//SIN DECLARARLOS AQUI, UN INDICE CREADO A MANO SE BORRARIA EN EL SIGUIENTE ARRANQUE.
//BD-12: UN FOLIO NO SE PUEDE REPETIR. ANTES DE CREARLO HAY QUE CONFIRMAR QUE NO HAY FOLIOS DUPLICADOS (01_diagnostico.sql)
@Index('UQ_cotizaciones_folio', { synchronize: false }) //unique: true, COLUMNAS: 'folioCot'
@Entity()
export class Cotizaciones {
  @PrimaryGeneratedColumn()
  idCotizacion!: number;

  @Column({ type: 'int' })
  idTipoCotizacionCot!: number;

  @Column({ type: 'int' })
  idUsuarioCot!: number;

  @Column({ type: 'varchar', length: 25 })
  folioCot!: string;

  @Column({ type: 'varchar', length: 105 })
  nomClienteCot!: string;

  //CLIENTE REGISTRADO SELECCIONADO COMO AGENTE ASOCIADO (NULL = NOMBRE CAPTURADO MANUALMENTE)
  @Column({ type: 'int', nullable: true })
  idClienteCot!: number | null;

  @Column({ type: 'varchar', length: 105, nullable: true })
  mercanciaCot!: string | null;

  @Column({ type: 'varchar', length: 105, nullable: true })
  transporteCot!: string | null;

  @Column({ type: 'varchar', length: 105, nullable: true })
  monedaCot!: string | null;

  @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
  sumaAseguradaCot!: number | null;

  @Column({ type: 'varchar', length: 105, nullable: true })
  estadoMercanciaCot!: string;

  @Column({ type: 'varchar', length: 105, nullable: true })
  sobredimensionadaCot!: string | null;

  @Column({ type: 'varchar', length: 105, nullable: true })
  contactoCot!: string | null;

  @Column({ type: 'varchar', length: 15, nullable: true })
  telefonoContactoCot!: string | null;

  @Column({ type: 'varchar', length: 105, nullable: true })
  correoContactoCot!: string | null;

  @Column({ type: 'float', nullable: true })
  cuotaSeguroCot!: number | null;

  @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
  costoSeguroCot!: number | null;

  @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
  ivaSeguroCot!: number | null;

  @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
  costoTotalSeguroCot!: number | null;

  @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
  costoContenedorSecoCot!: number | null;

  @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
  costoContenedorRefrigeradoCot!: number | null;

  @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
  costoContenedorIsotanqueCot!: number | null;

  @Column({ type: 'float', nullable: true })
  calcularContenedorSecoCot!: number | null;

  @Column({ type: 'float', nullable: true })
  calcularContenedorRefrigeradoCot!: number | null;

  @Column({ type: 'float', nullable: true })
  calcularContenedorIsotanqueCot!: number | null;

  //OJO: A PESAR DEL NOMBRE, true = "NO MOSTRAR CUOTA EN COTIZACION" (ES LO QUE GUARDA EL CHECK DEL FORMULARIO
  //DESDE SIEMPRE). NO SE RENOMBRA PARA NO TENER QUE MIGRAR LOS REGISTROS EXISTENTES
  @Column({ type: 'boolean', default: false })
  isCuotaVisibleCot!: boolean;

  @Column({ type: 'int', default: 0 })
  idSeguroUtilizadoCot!: number;

  @Column({ type: 'date', default: () => '(CURRENT_DATE)' })
  fechaAltaCot!: string;

  @Column({ type: 'int', default: 1 })
  idEstatusCot!: number;
}
