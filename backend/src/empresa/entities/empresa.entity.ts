import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity()
export class Empresa {
  @PrimaryGeneratedColumn()
  idEmpresa!: number;

  @Column({ type: 'varchar', length: 205 })
  razonSocialE!: string;

  @Column({ type: 'varchar', length: 20 })
  rfcE!: string;

  @Column({ type: 'varchar', length: 10 })
  codigoPostalE!: string;

  @Column({ type: 'varchar', length: 305 })
  estadoE!: string;

  @Column({ type: 'varchar', length: 305 })
  municipioE!: string;

  @Column({ type: 'varchar', length: 105 })
  coloniaE!: string;

  @Column({ type: 'varchar', length: 105 })
  calleE!: string;

  @Column({ type: 'varchar', length: 25 })
  numeroExtE!: string;

  @Column({ type: 'varchar', length: 25, nullable: true })
  numeroIntE?: string;

  @Column({ type: 'float' })
  costoContenedorSecoSafeSacE!: number;

  @Column({ type: 'float' })
  costoContenedorRefrigeradoSafeSacE!: number;

  @Column({ type: 'float' })
  costoContenedorIsotanqueSafeSacE!: number;

  @Column({ type: 'float' })
  costoMinimoCargaSafeSacE!: number;

  @Column({ type: 'float' })
  cuotaIvaE!: number;

  @Column({ type: 'varchar', length: 15 })
  serieE!: string;

  @Column({ type: 'float' })
  porcentajeComisionComisionistaE!: number;

  //PORCENTAJE DE COMISION DEL COMISIONISTA CUANDO EL SEGURO SE COBRO CON CUOTA MINIMA (isCuotaMinimaSeg)
  @Column({ type: 'float', default: 0 })
  cuotaCuotaMinimaE!: number;

  //DIAS SIN ASEGURAR PARA AVISAR AL INICIAR SESION (Y PARA EL DASHBOARD DE CLIENTES QUE NO ASEGURAN)
  @Column({ type: 'int', default: 14 })
  diasSinAsegurarE!: number;

  //COSTO DEL MONITOREO SATELITAL (SIN IVA) PARA SEGUROS DE CARGA
  @Column({ type: 'float', default: 0 })
  costoMonitoreoSatelitalE!: number;
}
