import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity()
export class Traslados {
  @PrimaryGeneratedColumn()
  idTraslado: number;

  @Column({ type: 'varchar', length: 105 })
  nomTraslado: string;

  @Column({ type: 'int', default: 1 })
  idEstatusT: number;
}
