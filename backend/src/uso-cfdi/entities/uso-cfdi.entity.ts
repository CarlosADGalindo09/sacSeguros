import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity()
export class UsoCfdi {
  @PrimaryGeneratedColumn()
  idUsoCfdi!: number;

  @Column({ type: 'varchar', length: 25 })
  claveCfdi!: string;

  @Column({ type: 'varchar', length: 105 })
  conceptoCfdi!: string;
}
