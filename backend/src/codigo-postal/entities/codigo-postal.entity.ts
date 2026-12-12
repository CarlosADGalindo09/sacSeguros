import { Column, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

//REN-01 Y BD-10: INDICE MANUAL (synchronize: false: EL ARRANQUE NO LO CREA NI LO BORRA). SE CREA CON backend/sql/fase3/02_indices.sql
@Index('IDX_codigo_postal_codigo', { synchronize: false }) //COLUMNAS: 'nomCodigoPostal'
@Entity()
export class CodigoPostal {
  @PrimaryGeneratedColumn()
  idCodigoPostal: number;

  @Column({ type: 'varchar', length: 20 })
  nomCodigoPostal: string;

  @Column({ type: 'varchar', length: 205 })
  estadoCP: string;

  @Column({ type: 'varchar', length: 205 })
  municipioCP: string;

  @Column({ type: 'varchar', length: 205 })
  coloniaCP: string;
}
