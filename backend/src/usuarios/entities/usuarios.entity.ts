import { hash } from "bcrypt";
import { BeforeInsert, BeforeUpdate, Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity()
export class Usuarios {
    @PrimaryGeneratedColumn()
    idUsuario!:number

    @Column({type:'varchar',length:65})
    nomUsuario!:string

    @Column({type:'varchar',length:55,unique:true})
    correoU!:string

    @Column({type:'varchar'})
    passwordU!:string

    @Column({type: 'int'})
    idPerfilU!:number

    @Column({type: 'int'})
    idEmpresaU!:number

    @Column({type: 'int', default: 1})
    primeraVezU!: number;

    @Column({type:'varchar',length:35,nullable: true})
    contrasenaSafeLinkU!:string | null;

    @Column({type:'int',nullable: true})
    btnCargaSafeLinkU!:number | null;

    @Column({type:'int',nullable: true})
    btnCargaDeducibleSafeLinkU!:number | null;

    @Column({type:'int',nullable: true})
    btnContenedorSafeLinkU!:number | null;

    @Column({type: 'int', default: 1})
    idEstatusU!: number;

    @BeforeInsert()
    async hashPasswordInsert(){
        this.passwordU= await hash(this.passwordU, Number(process.env.HASH_SALT));
    }

    @BeforeUpdate()
    async hashPasswordUpdate(){
        if(this.passwordU){
            this.passwordU= await hash(this.passwordU, Number(process.env.HASH_SALT));
        }
    }
}
