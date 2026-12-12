import {
  HttpException,
  HttpStatus,
  Injectable,
  UseGuards,
} from '@nestjs/common';
import { CreateComodityDto } from './dto/create-comodity.dto';
import { UpdateComodityDto } from './dto/update-comodity.dto';
import { InjectRepository } from '@nestjs/typeorm';
import axios from 'axios';
import { Repository } from 'typeorm';
import { Comodities } from './entities/comodity.entity';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import { GetTokenSafeLinkService } from 'src/utils/get-token-safelink.service';
import { Usuarios } from 'src/usuarios/entities/usuarios.entity';
import { ThrowErrorService } from 'src/utils/throw-error.service';

@UseGuards(JwtAuthGuard)
@Injectable()
export class ComoditiesService {
  constructor(
    @InjectRepository(Comodities)
    private comoditiesRepository: Repository<Comodities>,
    private readonly getTokenSafeLinkService: GetTokenSafeLinkService,
    @InjectRepository(Usuarios) private usuarioRepository: Repository<Usuarios>,
    private readonly throwErrorService: ThrowErrorService,
  ) {}

  findAll() {
    return this.comoditiesRepository.find();
  }

  async findIdCommoditySafelink(mercancia: string, idUsuarioReq: number) {
    //OBTENEMOS LOS DATOS DEL USUARIO
    const usuarioFound = await this.usuarioRepository.findOneBy({
      idUsuario: idUsuarioReq,
    });

    if (!usuarioFound) {
      throw new HttpException('Usuario no encontrado', HttpStatus.NOT_FOUND);
    }

    //OBTENEMOS EL TOKEN DE SAFELINK
    const tokenSafelink =
      await this.getTokenSafeLinkService.getTokenSafeLink(usuarioFound);

    //MEM-02: SI SAFELINK NO RESPONDE EN 5 s SE CANCELA Y SE REGRESA 0 (LA CAPTURA SIGUE SIN COMMODITY SUGERIDO).
    //EL TEMPORIZADOR SOLO CUENTA LA CONSULTA Y SE LIMPIA AL TERMINAR (ANTES SEGUIA VIVO AUNQUE LA RESPUESTA LLEGARA ANTES)
    const controller = new AbortController();
    const temporizador = setTimeout(() => controller.abort(), 5000);

    let getIdCommodity: any;
    try {
      getIdCommodity = await axios.get(
        `${process.env.URL_API_SAFELINK}/findCommoditie`,
        {
          params: {
            descripcionMercancia: mercancia,
            idOficinaProducto: 17980,
          },
          headers: {
            'Content-Type': 'application/json',
            'x-api-key': `${process.env.API_KEY_SAFELINK}`,
            Authorization: `Bearer ${tokenSafelink}`,
          },
          signal: controller.signal,
        },
      );

      return getIdCommodity.data.data[0].id;
    } catch (error) {
      if (axios.isCancel(error)) {
        return 0;
      } else {
        this.throwErrorService.throwErrorService(
          'Obtenemos el tipo de cambio de safelink',
          error,
          HttpStatus.UNAUTHORIZED,
        );
      }
    } finally {
      clearTimeout(temporizador);
    }
  }
}
