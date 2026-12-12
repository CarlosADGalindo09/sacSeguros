import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity()
export class Beneficiarios {
  @PrimaryGeneratedColumn()
  idBeneficiario!: number;

  @Column({ type: 'int' })
  idClienteBaseB!: number;

  @Column({ type: 'varchar', length: 65 })
  nomBeneficiario!: string;

  @Column({ type: 'varchar', length: 15 })
  rfcB!: string;

  @Column({ type: 'varchar', length: 55 })
  correoB!: string;

  @Column({ type: 'varchar', length: 10 })
  codigoPostalB!: string;

  @Column({ type: 'int' })
  idPaisB!: number;

  @Column({ type: 'int' })
  idEstadoB!: number;

  @Column({ type: 'varchar', length: 255 })
  municipioB!: string;

  @Column({ type: 'varchar', length: 65 })
  coloniaB!: string;

  @Column({ type: 'varchar', length: 65 })
  calleB!: string;

  @Column({ type: 'varchar', length: 55 })
  numExteriorB!: string;

  @Column({ type: 'varchar', length: 55 })
  numInteriorB!: string;

  @Column({ type: 'int', default: 1 })
  idEstatusB!: number;

  @Column({ type: 'int' })
  idUsuarioB!: number;

  @Column({ type: 'int' })
  idBeneficiarioSafeLink!: number;

  @Column({ type: 'boolean', default: true })
  isDeducibleSafelink!: boolean;

  //NOMBRE DEL ARCHIVO PDF DE LA CONSTANCIA DE SITUACION FISCAL (SE GUARDA EN storage/constancias-fiscales)
  @Column({ type: 'varchar', length: 120, nullable: true })
  constanciaFiscalB!: string | null;
}
