import { Index, Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

//BD-10: INDICES RESPALDADOS POR CONSULTAS REALES (06_AUDITORIA_BASE_DE_DATOS.md). synchronize: false = INDICE MANUAL: TYPEORM NO LO CREA NI LO
//BORRA AL ARRANCAR. SE CREA CON backend/sql/fase3/02_indices.sql (AHI ESTAN SUS COLUMNAS) DESPUES DE REVISAR EXPLAIN CON VOLUMEN REAL.
//SIN DECLARARLOS AQUI, UN INDICE CREADO A MANO SE BORRARIA EN EL SIGUIENTE ARRANQUE.
@Index('IDX_seguros_factura', { synchronize: false }) //COLUMNAS: 'idFacturaSeg'
@Index('IDX_seguros_cliente', { synchronize: false }) //COLUMNAS: 'idClienteSeg'
@Index('IDX_seguros_guia', { synchronize: false }) //COLUMNAS: 'numGuiaSeg'
@Index('IDX_seguros_usuario', { synchronize: false }) //COLUMNAS: 'idUsuarioSeg'
@Entity()
export class Seguros {
  @PrimaryGeneratedColumn()
  idSeguro!: number;

  @Column({ type: 'int' })
  idProveedorSeg!: number;

  @Column({ type: 'int' })
  idTipoSolicitudSeg!: number;

  @Column({ type: 'int' })
  idClienteBaseSeg!: number;

  @Column({ type: 'int' })
  idBeneficiarioSeg!: number;

  @Column({ type: 'varchar', length: 65, nullable: true })
  nomBeneficiarioDosSeg!: string | null;

  @Column({ type: 'varchar', length: 105 })
  numGuiaSeg!: string;

  @Column({ type: 'date', nullable: true })
  fechaCoberturaSeg!: string | null;

  @Column({ type: 'varchar', length: 50, nullable: true })
  horaCoberturaSeg!: string | null;

  @Column({ type: 'date', nullable: true })
  fechaLlegadaSeg!: string | null;

  //LEGACY: ANTES SE CAPTURABA EL NOMBRE DE LA LINEA TRANSPORTISTA COMO TEXTO. YA NO SE USA EN LA APLICACION,
  //SOLO SE CONSERVA PARA QUE TransportistasService MIGRE LOS NOMBRES AL CATALOGO (idTransportistaSeg).
  //SE PUEDE ELIMINAR DE LA ENTIDAD CUANDO LA MIGRACION YA SE HAYA EJECUTADO EN PRODUCCION.
  @Column({ type: 'varchar', length: 65, nullable: true, select: false })
  nomLineaTransporteSeg!: string | null;

  //ID DEL CATALOGO DE TRANSPORTISTAS (LINEA TRANSPORTISTA)
  @Column({ type: 'int', nullable: true })
  idTransportistaSeg!: number | null;

  @Column({ type: 'int', nullable: true })
  idLineaTransporteSeg!: number | null;

  @Column({ type: 'int', nullable: true })
  idVehiculoSeg!: number | null;

  @Column({ type: 'varchar', length: 25, nullable: true })
  placasSeg!: string | null;

  @Column({ type: 'varchar', length: 25, nullable: true })
  marcaSeg!: string | null;

  @Column({ type: 'varchar', length: 25, nullable: true })
  colorSeg!: string | null;

  @Column({ type: 'varchar', length: 25, nullable: true })
  serieSeg!: string | null;

  @Column({ type: 'varchar', length: 25, nullable: true })
  modeloSeg!: string | null;

  @Column({ type: 'varchar', length: 35, nullable: true })
  motorSeg!: string | null;

  @Column({ type: 'varchar', length: 65, nullable: true })
  nomChoferSeg!: string | null;

  @Column({ type: 'int', nullable: true })
  idTransporteSeg!: number | null;

  @Column({ type: 'int', nullable: true })
  idBuqueSeg!: number | null;

  @Column({ type: 'varchar', length: 35, nullable: true })
  numViajeBuqueSeg!: string | null;

  @Column({ type: 'int', nullable: true })
  idEmbarqueSeg!: number | null;

  @Column({ type: 'boolean' })
  isGpsSeg!: boolean; //si/no

  @Column({ type: 'boolean' })
  isMalEstadoMercanciaSeg!: boolean; //si/no

  @Column({ type: 'boolean' })
  isContinuidadTransitoSeg!: boolean; //si/no

  @Column({ type: 'int', nullable: true })
  idCarreteraSeg!: number | null;

  @Column({ type: 'int', nullable: true })
  idTrasladoSeg!: number | null;

  @Column({ type: 'int', nullable: true })
  idPaisOrigenSeg!: number | null;

  @Column({ type: 'int', nullable: true })
  idPaisOrigenCoberturaSeg!: number | null;

  @Column({ type: 'int' })
  idEstadoOrigenCoberturaSeg!: number;

  @Column({ type: 'varchar', length: 205 })
  municipioOrigenCoberturaSeg!: string;

  @Column({ type: 'int', nullable: true })
  idPaisDestinoCoberturaSeg!: number | null;

  @Column({ type: 'int' })
  idEstadoDestinoCoberturaSeg!: number;

  @Column({ type: 'varchar', length: 205 })
  municipioDestinoCoberturaSeg!: string;

  @Column({ type: 'boolean' })
  isRedondoSeg!: boolean; //si/no

  @Column({ type: 'int', nullable: true })
  idPaisDestinoRedondoSeg!: number | null;

  @Column({ type: 'int', nullable: true })
  idEstadoDestinoRedondoSeg!: number | null;

  @Column({ type: 'varchar', length: 205, nullable: true })
  municipioDestinoRedondoSeg!: string | null;

  @Column({ type: 'varchar', length: 505, nullable: true })
  rutaViajeSeg!: string | null;

  @Column({ type: 'int', nullable: true })
  idUbicacionBienesSeg!: number | null;

  @Column({ type: 'int', nullable: true })
  idPuertoCargaSeg!: number | null;

  @Column({ type: 'int', nullable: true })
  idPuertoDescargaSeg!: number | null;

  @Column({ type: 'varchar', length: 1055, nullable: true })
  mercanciaSeg!: string | null;

  @Column({ type: 'int', nullable: true })
  idComoditySeg!: number | null;

  @Column({ type: 'boolean' })
  isCargaSobredimensionadaSeg!: boolean; //si/no

  @Column({ type: 'int', nullable: true })
  idEmpaqueSeg!: number | null;

  @Column({ type: 'int', nullable: true })
  idMonedaSeg!: number | null;

  @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
  costoMercanciaSeg!: number | null;

  @Column({ type: 'decimal', precision: 15, scale: 6, nullable: true })
  tipoCambioMxnSeg!: number | null;

  @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
  costoMercanciaMxnSeg!: number | null;

  @Column({ type: 'float', nullable: true })
  incrementalSeg!: number | null;

  @Column({ type: 'boolean' })
  isContenedorAseguradoSeg!: boolean; //si/no

  @Column({ type: 'boolean' })
  isRemolqueFullSeg!: boolean; //si/no

  @Column({ type: 'int', nullable: true })
  idTipoContenedorUnoSeg!: number | null;

  @Column({ type: 'varchar', length: 25, nullable: true })
  numContenedorUnoSeg!: string | null;

  @Column({ type: 'int', nullable: true })
  idTamanoContenedorUnoSeg!: number | null;

  @Column({ type: 'int', nullable: true })
  idSumaAseguradaContenedorUnoSeg!: number | null;

  @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
  sumaAseguradaContenedorUnoSeg!: number | null;

  @Column({ type: 'int', nullable: true })
  idTipoContenedorDosSeg!: number | null;

  @Column({ type: 'varchar', length: 25, nullable: true })
  numContenedorDosSeg!: string | null;

  @Column({ type: 'int', nullable: true })
  idTamanoContenedorDosSeg!: number | null;

  @Column({ type: 'int', nullable: true })
  idSumaAseguradaContenedorDosSeg!: number | null;

  @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
  sumaAseguradaContenedorDosSeg!: number | null;

  @Column({ type: 'varchar', length: 505, nullable: true })
  observacionSeg?: string | null;

  @Column({ type: 'int' })
  idClienteSeg!: number;

  @Column({ type: 'int' })
  idDomicilioClienteSeg!: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
  subtotalProveedorSeg!: number | null;

  @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
  ivaTotalProveedorSeg!: number | null;

  @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
  totalProveedorSeg!: number | null;

  @Column({ type: 'float', nullable: true })
  cuotaAsignadaClienteSeg!: number | null;

  @Column({ type: 'boolean', default: false })
  isCuotaMinimaSeg!: boolean;

  @Column({ type: 'float', nullable: true })
  ivaAsignadoSeg!: number | null;

  @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
  subtotalClienteSeg!: number | null;

  @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
  ivaTotalClienteSeg!: number | null;

  @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
  totalClienteSeg!: number | null;

  @Column({ type: 'int', nullable: true })
  idSeguroSafelinkSeg!: number | null;

  @Column({ type: 'varchar', length: 105, nullable: true })
  numOperacionSafelinkSeg!: string | null;

  @Column({ type: 'varchar', length: 105, nullable: true })
  numSeguridadSafelinkSeg!: string | null;

  @Column({ type: 'longtext', nullable: true })
  condicionObligatoriaSafelinkSeg!: string | null;

  @Column({ type: 'longtext', nullable: true })
  transporteBuqueSafelinkSeg!: string | null;

  @Column({ type: 'longtext', nullable: true })
  rutasProgramadasSafelinkSeg!: string | null;

  @Column({ type: 'longtext', nullable: true })
  caminosCuotaSafelinkSeg!: string | null;

  @Column({ type: 'longtext', nullable: true })
  telefonosCelularesSafelinkSeg!: string | null;

  @Column({ type: 'longtext', nullable: true })
  sellosCandadosSafelinkSeg!: string | null;

  @Column({ type: 'longtext', nullable: true })
  revisionExhaustivaSafelinkSeg!: string | null;

  @Column({ type: 'longtext', nullable: true })
  dimensionesCapacidadSafelinkSeg!: string | null;

  @Column({ type: 'longtext', nullable: true })
  estadiaSafelinkSeg!: string | null;

  @Column({ type: 'longtext', nullable: true })
  sistemasMonitoreoSafelinkSeg!: string | null;

  @Column({ type: 'longtext', nullable: true })
  monitoreoGpsSafelinkSeg!: string | null;

  @Column({ type: 'longtext', nullable: true })
  textoDefaultSafelinkSeg!: string | null;

  @Column({ type: 'datetime', nullable: true })
  fechaCertificadoSeg!: string | null;

  @Column({ type: 'int', default: 0 })
  idCotizacionSeg!: number;

  @Column({ type: 'int', default: 0 })
  idFacturaSeg!: number;

  @Column({ type: 'int' })
  idUsuarioSeg!: number;

  @Column({ type: 'datetime', default: () => '(CURRENT_TIMESTAMP)' })
  fechaAltaSeg!: string;

  @Column({ type: 'int' })
  idEstatusSeg!: number;

  @Column({ type: 'boolean', default: false })
  isFijoSeg!: boolean;

  @Column({ type: 'boolean', default: false })
  isMonitoreoSatelitalSeg!: boolean;

  //SE CALCULA AL GUARDAR LA SOLICITUD DE CARGA (VER utils/monitoreo-especializado.ts)
  @Column({ type: 'boolean', default: false })
  isMonitoreoEspecializadoSeg!: boolean;

  //COSTO DEL MONITOREO SATELITAL (SIN IVA) QUE SE COBRO AL CALCULAR; YA VA INCLUIDO EN subtotalClienteSeg
  @Column({ type: 'float', default: 0 })
  costoMonitoreoSatelitalSeg!: number;
}
