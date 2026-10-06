import {
  HttpException,
  HttpStatus,
  Injectable,
} from '@nestjs/common';
import axios from 'axios';
import { Usuarios } from 'src/usuarios/entities/usuarios.entity';
import { ThrowErrorService } from './throw-error.service';

@Injectable()
export class GetTokenSafeLinkService {

    constructor(
        private readonly throwErrorService: ThrowErrorService,
      ){}

    //OBTENEMOS EL TOKEN DE SAFELINK
  async getTokenSafeLink(usuario:Usuarios){
    
    let formLogin:any
    if(usuario.idPerfilU!=3){
      //SI EL USUARIO ES PERSONAL DE SAC Y NO A LLENADO SU CONTRASEÑA DE SAFELINK NO LE VA A PERMITIR CONTINUAR
      if(!usuario.contrasenaSafelinkU?.trim()){
        throw new HttpException('El usuario no tiene una contraseña definida para Safelink', HttpStatus.NOT_FOUND);//codigo 404
      }

      formLogin = {
          email:usuario.correoU,
          password:usuario.contrasenaSafelinkU,
      };

    }else{
      formLogin = {
          email:process.env.EMAIL_SAFELINK,
          password:process.env.PASSWORD_SAFELINK,
      };
    }

    try { 

      //INICIAMOS SESION EN SAFELINK
      const responseLoginSafeLink = await axios.post(`${process.env.URL_LOGIN_API_SAFELINK}/login`,formLogin,{headers:{'Content-Type':'application/json','x-api-key':process.env.API_KEY_SAFELINK}});

      return responseLoginSafeLink.data.token

    } catch (error) { 

      this.throwErrorService.throwErrorService( 
        'la obtención del token de SafeLink', 
        error, 
        HttpStatus.UNAUTHORIZED 
      ); 

    }
    
  }
    
}