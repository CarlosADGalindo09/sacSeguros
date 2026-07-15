import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { CreateCertificadoSeguroDto } from './dto/create-certificado-seguro.dto';
import { UpdateCertificadoSeguroDto } from './dto/update-certificado-seguro.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CertificadoSeguro } from './entities/certificado-seguro.entity';
import { Bitacora } from 'src/bitacora/entities/bitacora.entity';
import { RegisterBitacoraCertificadoSeguroDto } from './dto/register-bitacora-certificado-seguro.dto';
import { Seguros } from 'src/seguros/entities/seguros.entity';
import { Cotizaciones } from 'src/cotizaciones/entities/cotizaciones.entity';

@Injectable()
export class CertificadoSeguroService {

  constructor(@InjectRepository(CertificadoSeguro) private certificadoSeguroRepository:Repository<CertificadoSeguro>,
  @InjectRepository(Seguros) private segurosRepository:Repository<Seguros>,
  @InjectRepository(Cotizaciones) private cotizacionesRepository:Repository<Cotizaciones>,
  @InjectRepository(Bitacora) private bitacoraRepository:Repository<Bitacora>){}

  //NO SE USA
  async create(certificadoSeguro: CreateCertificadoSeguroDto,idUsuarioReq:number) {
    certificadoSeguro.idUsuarioCS=idUsuarioReq;

    const newCertificadoSeguro= this.certificadoSeguroRepository.create(certificadoSeguro);
    const certificadoSeguroSave=await this.certificadoSeguroRepository.save(newCertificadoSeguro);

    if(!certificadoSeguroSave){
      throw new HttpException('Error al registrar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    //MODIFICAMO EL ESTATUS DEL SEGURO
    this.segurosRepository.update(
      { 
        idSeguro:certificadoSeguro.idSeguroCS
        }, // Criterio: donde el ID esté en la lista userIds
      { idEstatusSeg: 1} // Valores a actualizar
    );

    const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'CERTIFICADOS SEGUROS',idAccionB:1,idRegistroB:certificadoSeguroSave.idCertificadoSeguro}
    return this.registerBitacora(bitacora);
  }

  findAll() {
    return `This action returns all certificadoSeguro`;
  }

  async findAllByIdSeguro(idSeguro: number) {
    const certificadosFound = await this.certificadoSeguroRepository.query(`SELECT *,cuotaAsignadaClienteSeg,nomUsuario FROM certificado_seguro LEFT JOIN seguros ON certificado_seguro.idSeguroCS=seguros.idSeguro LEFT JOIN usuarios ON certificado_seguro.idUsuarioCS=usuarios.idUsuario WHERE idSeguroCS=${idSeguro}`);

    return certificadosFound

    /* return certificadosFound.map(certificado => ({
      ...certificado,
      urlArchivoUnoCS:`${process.env.HOST_BACKEND}${certificado.urlArchivoUnoCS}`
    })); */
  }

  async findOneCertificado(certificado: string) {

    const existeContenedorContenedor = await this.certificadoSeguroRepository.findOneBy({certificadoUnoCS:certificado,idEstatusCS:1});

    if(existeContenedorContenedor){
      return true;
    }

    return false;
  }

  async uploadPdf(id: number,pdf:UpdateCertificadoSeguroDto,idUsuarioReq:number) {
    const certificadoSeguroFound=await this.certificadoSeguroRepository.findOneBy({idCertificadoSeguro:id});

    if(!certificadoSeguroFound){
      throw new HttpException('El certificado del seguro no existe', HttpStatus.NOT_FOUND);//codigo 404
    }

    const certificadoSeguroUpdate=Object.assign(certificadoSeguroFound,pdf);
    const certificadoSeguroSave= await this.certificadoSeguroRepository.save(certificadoSeguroUpdate);

    if(!certificadoSeguroSave){
      throw new HttpException('Error al registrar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    //MODIFICAMO EL ESTATUS DEL SEGURO
    this.segurosRepository.update(
      { 
        idSeguro:certificadoSeguroFound.idSeguroCS
        }, // Criterio: donde el ID esté en la lista userIds
      { idEstatusSeg: 2,
        idCertificadoSeg:id
      } // Valores a actualizar
    );
  
      const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'CERTIFICADOS SEGUROS',idAccionB:6,idRegistroB:id}
      return this.registerBitacora(bitacora);
    }

  async updateDelete(id: number, certificadoSeguro: UpdateCertificadoSeguroDto,idUsuarioReq:number) {
    const certificadoSeguroFound=await this.certificadoSeguroRepository.findOneBy({idCertificadoSeguro:id});

    if(!certificadoSeguroFound){
      throw new HttpException('El certificado del seguro no existe', HttpStatus.NOT_FOUND);//codigo 404
    }

    const certificadoSeguroSave= await this.certificadoSeguroRepository.update(
      { 
        idCertificadoSeguro:id
        }, // Criterio: donde el ID esté en la lista userIds
      { idEstatusCS: 0,
        motivoCS: certificadoSeguro.motivoCS,
      } // Valores a actualizar
    );

    if(!certificadoSeguroSave){
      throw new HttpException('Error al poner inactivo', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const seguroFound=await this.segurosRepository.findOneBy({idSeguro:certificadoSeguroFound.idSeguroCS});

    if(!seguroFound){
      throw new HttpException('El seguro no existe', HttpStatus.NOT_FOUND);//codigo 404
    }

    if(seguroFound.idCotizacionSeg!=0){
      const cotizacionUpdate= await this.cotizacionesRepository.update(
        { 
          idCotizacion:seguroFound.idCotizacionSeg
          }, // Criterio: donde el ID esté en la lista userIds
        { idEstatusCot: 2,
        } // Valores a actualizar
      );

      if(!cotizacionUpdate){
        throw new HttpException('Error al actualizar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
      }

      const seguroUpdate= await this.segurosRepository.update(
        { 
          idSeguro:seguroFound.idSeguro
          }, // Criterio: donde el ID esté en la lista userIds
        { idCotizacionSeg: 0,
          idEstatusSeg: 1,
        } // Valores a actualizar
      );

      if(!seguroUpdate){
        throw new HttpException('Error al actualizar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
      }
    }

    const seguroUpdateEstado= await this.segurosRepository.update(
        { 
          idSeguro:seguroFound.idSeguro
          }, // Criterio: donde el ID esté en la lista userIds
        { idEstatusSeg: 1,
        } // Valores a actualizar
      );

      if(!seguroUpdateEstado){
        throw new HttpException('Error al actualizar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
      }
  
    const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'CERTIFICADOS SEGUROS',idAccionB:3,idRegistroB:id}
    await this.registerBitacora(bitacora);

    const certificadosFound= await this.findAllByIdSeguro(seguroFound.idSeguro)

    return certificadosFound[0]
  }

  async updateFacturas(id: number, certificadoSeguro: UpdateCertificadoSeguroDto,idUsuarioReq:number) {
    const certificadoSeguroFound=await this.certificadoSeguroRepository.findOneBy({idCertificadoSeguro:id});

    if(!certificadoSeguroFound){
      throw new HttpException('El certificado del seguro no existe', HttpStatus.NOT_FOUND);//codigo 404
    }

    const certificadoSeguroUpdate=Object.assign(certificadoSeguroFound,certificadoSeguro);
    const certificadoSeguroSave= await this.certificadoSeguroRepository.save(certificadoSeguroUpdate);

    if(!certificadoSeguroSave){
      throw new HttpException('Error al registrar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'CERTIFICADOS SEGUROS',idAccionB:2,idRegistroB:id}
    return this.registerBitacora(bitacora);
  }
    
  //REGISTRAR EN BITACORA
  registerBitacora(bitacora:RegisterBitacoraCertificadoSeguroDto){
    const newBitacora= this.bitacoraRepository.create(bitacora);
    return this.bitacoraRepository.save(newBitacora);
  }
}
