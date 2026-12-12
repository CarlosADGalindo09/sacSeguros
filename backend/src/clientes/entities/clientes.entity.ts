import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity()
export class Clientes {
  @PrimaryGeneratedColumn()
  idCliente!: number;

  @Column({ type: 'int' })
  idClienteBaseC!: number;

  @Column({ type: 'varchar', length: 65 })
  nomCliente!: string;

  @Column({ type: 'varchar', length: 15 })
  rfcC!: string;

  @Column({ type: 'int' })
  idRegimenFiscalC!: number;

  @Column({ type: 'int' })
  idFormaPagoC!: number;

  @Column({ type: 'varchar', length: 55 })
  correoC!: string;

  @Column({ type: 'varchar', length: 10 })
  codigoPostalC!: string;

  @Column({ type: 'int' })
  idPaisC!: number;

  @Column({ type: 'int' })
  idEstadoC!: number;

  @Column({ type: 'varchar', length: 255 })
  municipioC!: string;

  @Column({ type: 'varchar', length: 65 })
  coloniaC!: string;

  @Column({ type: 'varchar', length: 65 })
  calleC!: string;

  @Column({ type: 'varchar', length: 55 })
  numExteriorC!: string;

  @Column({ type: 'varchar', length: 55 })
  numInteriorC!: string;

  @Column({ type: 'int' })
  diasVencimientoC!: number;

  @Column({ type: 'float' })
  cuotaAsignadaC!: number;

  @Column({ type: 'float' })
  cuotaContenedorUnoC!: number;

  @Column({ type: 'float' })
  cuotaContenedorDosC!: number;

  @Column({ type: 'boolean' })
  isDefaultC!: boolean;

  @Column({ type: 'float', nullable: true })
  costoContenedorSecoSafeC!: number | null;

  @Column({ type: 'float', nullable: true })
  costoContenedorRefrigeradoSafeC!: number | null;

  @Column({ type: 'float', nullable: true })
  costoContenedorIsotanqueSafeC!: number | null;

  @Column({ type: 'float', nullable: true })
  costoMinimoSafelinkC!: number | null;

  @Column({ type: 'int', default: 1 })
  idEstatusC!: number;

  @Column({ type: 'int' })
  idUsuarioC!: number;
}
