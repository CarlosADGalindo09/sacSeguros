import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { CreateCertificadoSeguroDto } from './dto/create-certificado-seguro.dto';
import { UpdateCertificadoSeguroDto } from './dto/update-certificado-seguro.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CertificadoSeguro } from './entities/certificado-seguro.entity';
import { Bitacora } from 'src/bitacora/entities/bitacora.entity';
import { RegisterBitacoraCertificadoSeguroDto } from './dto/register-bitacora-certificado-seguro.dto';
import { Seguros } from 'src/seguros/entities/seguros.entity';

@Injectable()
export class CertificadoSeguroService {

  constructor(@InjectRepository(CertificadoSeguro) private certificadoSeguroRepository:Repository<CertificadoSeguro>,
  @InjectRepository(Seguros) private segurosRepository:Repository<Seguros>,
  @InjectRepository(Bitacora) private bitacoraRepository:Repository<Bitacora>){}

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
    const certificadosFound = await this.certificadoSeguroRepository.query(`SELECT *,nomProveedor,nomMoneda,nomUsuario FROM certificado_seguro LEFT JOIN proveedores ON certificado_seguro.idProveedorCS=proveedores.idProveedor LEFT JOIN monedas ON certificado_seguro.idMonedaCS=monedas.idMoneda LEFT JOIN usuarios ON certificado_seguro.idUsuarioCS=usuarios.idUsuario WHERE idSeguroCS=${idSeguro}`);

    return certificadosFound.map(certificado => ({
      ...certificado,
      urlArchivoUnoCS:`${process.env.HOST_BACKEND}${certificado.urlArchivoUnoCS}`
    }));
  }

  async findOneCertificado(certificado: string) {

    const existeContenedorContenedor = await this.certificadoSeguroRepository.findOneBy({certificadoUnoCS:certificado,idEstatusCS:1});

    if(existeContenedorContenedor){
      return true;
    }

    return false;
  }

  /* async updateCertificados(id: number, certificadoSeguro: UpdateCertificadoSeguroDto,idUsuarioReq:number) {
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
  } */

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
      { idEstatusCS: certificadoSeguro.idEstatusCS,
        motivoCS: certificadoSeguro.motivoCS,
      } // Valores a actualizar
    );

    if(!certificadoSeguroSave){
      throw new HttpException('Error al poner inactivo', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'CERTIFICADOS SEGUROS',idAccionB:3,idRegistroB:id}
    return this.registerBitacora(bitacora);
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
