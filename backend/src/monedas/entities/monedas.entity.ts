import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity()
export class Monedas {
  @PrimaryGeneratedColumn()
  idMoneda!: number;

  @Column({ type: 'varchar', length: 25 })
  nomMoneda!: string;

  @Column({ type: 'varchar', unique: true, length: 10 })
  codigoM!: string;

  @Column({ type: 'int', default: 1 })
  idEstatusM!: number;
}
