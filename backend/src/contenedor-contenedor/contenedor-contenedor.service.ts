import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { CreateContenedorContenedorDto } from './dto/create-contenedor-contenedor.dto';
import { UpdateContenedorContenedorDto } from './dto/update-contenedor-contenedor.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Bitacora } from 'src/bitacora/entities/bitacora.entity';
import { ContenedorContenedor } from './entities/contenedor-contenedor.entity';
import { RegisterBitacoraContenedorContenedorDto } from './dto/register-bitacora-contenedor-contenedor.dto';

@Injectable()
export class ContenedorContenedorService {

  constructor(@InjectRepository(ContenedorContenedor) private contenedorContenedorRepository:Repository<ContenedorContenedor>,
            @InjectRepository(Bitacora) private bitacoraRepository:Repository<Bitacora>){}

  async create(contenedorContenedor: CreateContenedorContenedorDto,idUsuarioReq:number) {
    const newContenedorContenedor= this.contenedorContenedorRepository.create(contenedorContenedor);
    const contenedorContenedorSave=await this.contenedorContenedorRepository.save(newContenedorContenedor);

    if(!contenedorContenedorSave){
      throw new HttpException('Error al registrar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'SEGUROS CONTENEDORES',idAccionB:1,idRegistroB:contenedorContenedorSave.idContenedorCSC}
    return this.registerBitacora(bitacora);
  }

  findAllAdd(idUsuarioReq: number) {
    return this.contenedorContenedorRepository.query(`SELECT *,nomContenedor,e1.nomEstado AS nomEstadoOrigenCobertura,e2.nomEstado AS nomEstadoDestinoCobertura,m1.nomMunicipio AS nomMunicipioOrigenCobertura,m2.nomMunicipio AS nomMunicipioDestinoCobertura,nomUsuario FROM contenedor_contenedor INNER JOIN contenedores ON contenedor_contenedor.idContenedorCSC=contenedores.idContenedor INNER JOIN estados AS e1 ON contenedor_contenedor.idEstadoOrigenCoberturaCSC=e1.idEstado INNER JOIN estados AS e2 ON contenedor_contenedor.idEstadoDestinoCoberturaCSC=e2.idEstado INNER JOIN municipios AS m1 ON contenedor_contenedor.idMunicipioOrigenCoberturaCSC=m1.idMunicipio INNER JOIN municipios AS m2 ON contenedor_contenedor.idMunicipioDestinoCoberturaCSC=m2.idMunicipio INNER JOIN usuarios ON contenedor_contenedor.idUsuarioCSC=usuarios.idUsuario WHERE idSeguroCSC=${idUsuarioReq}`);
  }

  findAll(id: number) {
    return this.contenedorContenedorRepository.query(`SELECT *,nomContenedor,e1.nomEstado AS nomEstadoOrigenCobertura,e2.nomEstado AS nomEstadoDestinoCobertura,m1.nomMunicipio AS nomMunicipioOrigenCobertura,m2.nomMunicipio AS nomMunicipioDestinoCobertura,nomUsuario FROM contenedor_contenedor INNER JOIN contenedores ON contenedor_contenedor.idContenedorCSC=contenedores.idContenedor INNER JOIN estados AS e1 ON contenedor_contenedor.idEstadoOrigenCoberturaCSC=e1.idEstado INNER JOIN estados AS e2 ON contenedor_contenedor.idEstadoDestinoCoberturaCSC=e2.idEstado INNER JOIN municipios AS m1 ON contenedor_contenedor.idMunicipioOrigenCoberturaCSC=m1.idMunicipio INNER JOIN municipios AS m2 ON contenedor_contenedor.idMunicipioDestinoCoberturaCSC=m2.idMunicipio INNER JOIN usuarios ON contenedor_contenedor.idUsuarioCSC=usuarios.idUsuario WHERE idSeguroCSC=${id}`);
  }

  async update(id: number, contenedorContenedor: UpdateContenedorContenedorDto,idUsuarioReq:number) {
    const contenedorContenedorFound=await this.contenedorContenedorRepository.findOneBy({idContenedorSeguroCon:id});

    if(!contenedorContenedorFound){
      throw new HttpException('El contenedor del seguro no existe', HttpStatus.NOT_FOUND);//codigo 404
    }

    const contenedorContenedorUpdate=Object.assign(contenedorContenedorFound,contenedorContenedor);
    const contenedorContenedorSave= await this.contenedorContenedorRepository.save(contenedorContenedorUpdate);

    if(!contenedorContenedorSave){
      throw new HttpException('Error al editar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'SEGUROS CONTENEDORES',idAccionB:2,idRegistroB:id}
    return this.registerBitacora(bitacora);
  }

  async remove(id: number,idUsuarioReq:number) {
    const contenedorContenedorFound=await this.contenedorContenedorRepository.findOneBy({idContenedorSeguroCon:id});

    if(!contenedorContenedorFound){
      throw new HttpException('El contenedor no existe', HttpStatus.NOT_FOUND);//codigo 404
    }

    const contenedorContenedorSave= await this.contenedorContenedorRepository.query(`DELETE FROM contenedor_contenedor WHERE idContenedorSeguroCon=${id}`);

    if(!contenedorContenedorSave){
      throw new HttpException('Error al eliminar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'SEGUROS CONTENEDORES',idAccionB:5,idRegistroB:id}
    return this.registerBitacora(bitacora);
  }
    
  //REGISTRAR EN BITACORA
  registerBitacora(bitacora:RegisterBitacoraContenedorContenedorDto){
    const newBitacora= this.bitacoraRepository.create(bitacora);
    return this.bitacoraRepository.save(newBitacora);
  }
}
