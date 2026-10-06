import { HttpException, HttpStatus, Injectable, UnauthorizedException } from '@nestjs/common';
import { RegisterAuthDto } from './dto/register-auth.dto';
import { LoginAuthDto } from './dto/login-auth.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Usuarios } from 'src/usuarios/entities/usuarios.entity';
import { Repository } from 'typeorm';
import { compare } from 'bcrypt'
import { JwtService } from '@nestjs/jwt';
import axios from 'axios';
import { ThrowErrorService } from 'src/utils/throw-error.service';

@Injectable()
export class AuthService {

  constructor(
    @InjectRepository(Usuarios) private usuarioRepository:Repository<Usuarios>, 
    private jwtService:JwtService,
    private readonly throwErrorService: ThrowErrorService,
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

    const tipoCambioMxn:number = await this.getTipoCambioSafeLink(usuarioFound)

    const userNew = {
      idUsuario: usuarioFound.idUsuario,
      nomUsuario: usuarioFound.nomUsuario,
      correoU: usuarioFound.correoU,
      idPerfilU: usuarioFound.idPerfilU,
      primeraVezU: usuarioFound.primeraVezU,
      tipoCambio:tipoCambioMxn
    }

    const data={
      usuario:userNew,
      token:token
    }

    return data;
  }

  async getMe(idUsuario: number) {
    const usuario = await this.usuarioRepository.findOne({
      where: {
        idUsuario: idUsuario,
        idEstatusU: 1,
      },
    });

    if (!usuario) {
      throw new UnauthorizedException('Usuario no encontrado');
    }

    const tipoCambioMxn:number = await this.getTipoCambioSafeLink(usuario)

    const userNew = {
      idUsuario: usuario.idUsuario,
      nomUsuario: usuario.nomUsuario,
      correoU: usuario.correoU,
      idPerfilU: usuario.idPerfilU,
      primeraVezU: usuario.primeraVezU,
      tipoCambio:tipoCambioMxn
    }

    return userNew;
  }

  //OBTENEMOS EL TOKEN DE SAFELINK
  async getTipoCambioSafeLink(usuario:Usuarios) {

    //OBTENEMOS LA FECHA DE HOY EN FORMATO AAAA/MM/DD
    const today = this.getFechaHoy()

    const formLogin = {
      email: process.env.EMAIL_SAFELINK,
      password: process.env.PASSWORD_SAFELINK,
    };


    let responseLoginSafeLink:any;
    try {

      //INICIAMOS SESION EN SAFELINK
      responseLoginSafeLink = await axios.post(`${process.env.URL_LOGIN_API_SAFELINK}/login`, formLogin, { headers: { 'Content-Type': 'application/json', 'x-api-key': process.env.API_KEY_SAFELINK } });
  
    } catch (error) {
      console.log(`login: ${error}`)
      this.throwErrorService.throwErrorService(
        'Iniciamos sesion en safelink',
        error,
        HttpStatus.UNAUTHORIZED
      );

    }

    try {

      const getTipoCambioSafeLink = await axios.get(`${process.env.URL_API_SAFELINK}/getTipoCambio/date/${today}`, { headers: { 'Content-Type': 'application/json', 'x-api-key': `${process.env.API_KEY_SAFELINK}`, 'Authorization': `Bearer ${responseLoginSafeLink.data.token}` } });

      return Number(getTipoCambioSafeLink.data.data.tipo_cambio)
  
    } catch (error) {
      console.log(`tipo cambio: ${error}`)

      this.throwErrorService.throwErrorService(
        'Obtenemos el tipo de cambio de safelink',
        error,
        HttpStatus.UNAUTHORIZED
      );

    }
  }

  getFechaHoy() {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/Mexico_City',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).format(new Date());
  }

}
