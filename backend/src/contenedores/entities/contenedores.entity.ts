import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity()
export class Contenedores {
  @PrimaryGeneratedColumn()
  idContenedor: number;

  @Column({ type: 'varchar', length: 55 })
  nomContenedor: string;

  @Column({ type: 'int' })
  idTipoContenedorC: number;

  @Column({ type: 'int', default: 1 })
  idEstatusC: number;
}
