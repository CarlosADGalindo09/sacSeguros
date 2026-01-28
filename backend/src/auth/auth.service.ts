import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { RegisterAuthDto } from './dto/register-auth.dto';
import { LoginAuthDto } from './dto/login-auth.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Usuarios } from 'src/usuarios/entities/usuarios.entity';
import { Repository } from 'typeorm';
import { compare } from 'bcrypt'
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {

  constructor(
    @InjectRepository(Usuarios) private usuarioRepository:Repository<Usuarios>, 
    private jwtService:JwtService
  ){}

  async register(usuario: RegisterAuthDto) {
    const emailExist= await this.usuarioRepository.findOne({
      where:{
        correoU:usuario.correoU,
        idEstatusU:1
      }
    });

    if(emailExist){
      throw new HttpException('El correo ya existe', HttpStatus.CONFLICT);//codigo 409
    }

    const newUsuario= this.usuarioRepository.create(usuario);
    const usuarioSave= await this.usuarioRepository.save(newUsuario);

    const payload={
      id:usuarioSave.idUsuario,
      nombre:usuarioSave.nomUsuario,
      rol:usuarioSave.idPerfilU
    };
    const token=this.jwtService.sign(payload);
    const { passwordU, ...usuarioNew } = usuarioSave;
    const data={
      usuario:usuarioNew,
      token:'Bearer '+token
    }

    return data;
  }

  async login(usuario: LoginAuthDto) {

    const usuarioFound= await this.usuarioRepository.findOne({
      where:{
        correoU:usuario.correoU,
        idEstatusU:1
      }
    }); 

    /* const usuarioFound= await this.usuarioRepository.query(`SELECT *,nomPerfil FROM usuarios LEFT JOIN perfiles ON usuarios.idPerfilU=perfiles.idPerfil WHERE correoU='${usuario.correoU}' AND idEstatusU=1 LIMIT 1`);

    console.log() */

    if(!usuarioFound){
      throw new HttpException('El correo no existe', HttpStatus.NOT_FOUND);//codigo 404
    }

    const passwordValid= await compare(usuario.passwordU,usuarioFound.passwordU);

    if(!passwordValid){
      throw new HttpException('La contraseña es incorrecta', HttpStatus.FORBIDDEN);//codigo 403
    }

    const payload={
      id:usuarioFound.idUsuario,
      nombre:usuarioFound.nomUsuario,
      rol:usuarioFound.idPerfilU,
    };
    const token=this.jwtService.sign(payload);
    const { passwordU, ...usuarioNew } = usuarioFound;
    const data={
      usuario:usuarioNew,
      token:token
    }

    return data;
  }

}
