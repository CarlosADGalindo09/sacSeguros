import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity()
export class Empaques {
  @PrimaryGeneratedColumn()
  idEmpaque: number;

  @Column({ type: 'varchar', length: 105 })
  nomEmpaque: string;

  @Column({ type: 'int', default: 1 })
  idEstatusE: number;
}
