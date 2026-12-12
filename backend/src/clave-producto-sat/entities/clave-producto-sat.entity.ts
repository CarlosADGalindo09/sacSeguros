import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity()
export class ClaveProductoSat {
  @PrimaryGeneratedColumn()
  idClaveProductoSat!: number;

  @Column({ type: 'varchar', length: 25 })
  claveCPS!: string;

  @Column({ type: 'varchar', length: 105 })
  servicioCPS!: string;

  @Column({ type: 'varchar', length: 55 })
  identificacionCPS!: string;

  @Column({ type: 'varchar', length: 25 })
  claveUnidadCPS!: string;

  @Column({ type: 'varchar', length: 55 })
  unidadCPS!: string;

  @Column({ type: 'varchar', length: 105 })
  descripcionCPS!: string;
}
