import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

export class Home {}

@Entity()
export class HomeImagen {
  @PrimaryGeneratedColumn()
  idImagen: number;

  @Column({ type: 'varchar', length: 255 })
  urlImagen: string;

  @Column({ type: 'varchar', length: 55 })
  nomImagen: string;
}

@Entity()
export class HomePdf {
  @PrimaryGeneratedColumn()
  idPdf: number;

  @Column({ type: 'varchar', length: 255 })
  urlPdf: string;

  @Column({ type: 'varchar', length: 55 })
  nomPdf: string;
}
