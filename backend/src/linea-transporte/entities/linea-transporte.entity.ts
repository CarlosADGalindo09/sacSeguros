import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity()
export class LineaTransporte {
  @PrimaryGeneratedColumn()
  idLineaTransporte: number;

  @Column({ type: 'varchar', length: 55 })
  nomLineaTransporte: string;

  @Column({ type: 'int', default: 1 })
  idEstatusLT: number;
}
