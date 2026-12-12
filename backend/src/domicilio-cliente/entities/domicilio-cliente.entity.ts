import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity()
export class DomicilioCliente {
  @PrimaryGeneratedColumn()
  idDomicilioCliente: number;

  @Column({ type: 'int' })
  idClienteDC: number;

  @Column({ type: 'varchar', length: 10 })
  codigoPostalDC: string;

  @Column({ type: 'int' })
  idPaisDC: number;

  @Column({ type: 'int' })
  idEstadoDC: number;

  @Column({ type: 'varchar', length: 255 })
  municipioDC: string;

  @Column({ type: 'varchar', length: 65 })
  coloniaDC: string;

  @Column({ type: 'varchar', length: 65 })
  calleDC: string;

  @Column({ type: 'varchar', length: 55 })
  numExteriorDC: string;

  @Column({ type: 'varchar', length: 55 })
  numInteriorDC?: string;

  @Column({ type: 'int' })
  diasVencimientoDC: number;

  @Column({ type: 'boolean' })
  isDefaultDC: boolean;
}
