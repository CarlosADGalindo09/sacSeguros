import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity()
export class Vehiculos {
  @PrimaryGeneratedColumn()
  idVehiculo!: number;

  @Column({ type: 'varchar', length: 55 })
  nomVehiculo!: string;

  @Column({ type: 'int', default: 1 })
  idEstatusV!: number;
}
