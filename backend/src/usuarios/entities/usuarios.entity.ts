import { hash } from 'bcrypt';
import {
  BeforeInsert,
  BeforeUpdate,
  Column,
  Entity,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { esPasswordPendiente } from '../password-pendiente';

const SALT_ROUNDS_DEFAULT = 10;

//HASH_SALT ES OPCIONAL EN EL .env; SI NO EXISTE O ES INVALIDO SE USAN 10 RONDAS
export const getSaltRounds = (): number => {
  const rounds = Number(process.env.HASH_SALT);
  return Number.isInteger(rounds) && rounds >= 4 ? rounds : SALT_ROUNDS_DEFAULT;
};

const esHashBcrypt = (valor: string): boolean =>
  /^\$2[aby]\$\d{2}\$.{53}$/.test(valor);

@Entity()
export class Usuarios {
  @PrimaryGeneratedColumn()
  idUsuario!: number;

  @Column({ type: 'varchar', length: 65 })
  nomUsuario!: string;

  @Column({ type: 'varchar', length: 55, unique: true })
  correoU!: string;

  @Column({ type: 'varchar' })
  passwordU!: string;

  @Column({ type: 'int' })
  idPerfilU!: number;

  @Column({ type: 'int' })
  idEmpresaU!: number;

  @Column({ type: 'int', default: 1 })
  primeraVezU!: number;

  @Column({ type: 'varchar', length: 35, nullable: true })
  contrasenaSafelinkU!: string | null;

  @Column({ type: 'int', default: 1 })
  idEstatusU!: number;

  //LA MARCA DE CONTRASEÑA PENDIENTE (SEG-17) SE GUARDA TAL CUAL: NO ES UNA CONTRASEÑA
  @BeforeInsert()
  async hashPasswordInsert() {
    if (!esPasswordPendiente(this.passwordU)) {
      this.passwordU = await hash(this.passwordU, getSaltRounds());
    }
  }

  //SOLO SE HASHEA SI ES UNA CONTRASEÑA NUEVA EN TEXTO PLANO. ANTES, AL GUARDAR LA ENTIDAD COMPLETA
  //(EJ. AL EDITAR EL USUARIO O ACEPTAR TERMINOS) SE VOLVIA A HASHEAR EL HASH Y LA CONTRASEÑA DEJABA DE FUNCIONAR
  @BeforeUpdate()
  async hashPasswordUpdate() {
    if (
      this.passwordU &&
      !esHashBcrypt(this.passwordU) &&
      !esPasswordPendiente(this.passwordU)
    ) {
      this.passwordU = await hash(this.passwordU, getSaltRounds());
    }
  }
}
