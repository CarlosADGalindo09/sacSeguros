import { hash } from "bcrypt";
import { BeforeInsert, Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity()
export class Usuarios {
    @PrimaryGeneratedColumn()
    idUsuario:number

    @Column({type:'varchar',length:65})
    nomUsuario:string

    @Column({type:'varchar',length:55,unique:true})
    correoU:string

    @Column({type:'varchar'})
    passwordU:string

    @Column({type: 'int'})
    idPerfilU:number

    @Column({type: 'int'})
    idEmpresaU:number

    @Column({type: 'int', default: 1})
    primeraVezU: number;

    @Column({type: 'int', default: 1})
    idEstatusU: number;

    @BeforeInsert()
    async hashPassword(){
        this.passwordU= await hash(this.passwordU, Number(process.env.HASH_SALT));
    }
}
