import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import * as ExcelJS from 'exceljs';
import * as path from 'path';
import { CreateCotizacionesDto } from './dto/create-cotizaciones.dto';
import { UpdateCotizacionesDto } from './dto/update-cotizaciones.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Cotizaciones } from './entities/cotizaciones.entity';
import { Bitacora } from 'src/bitacora/entities/bitacora.entity';
import { RegisterBitacoraCotizacionesDto } from './dto/register-bitacora-cotizaciones';
import { SendMailService } from './utils/send-cotizacion-mail.service';
import { PdfCotizacionService } from './utils/generar-cotizacion.service';

@Injectable()
export class CotizacionesService {

  constructor(@InjectRepository(Cotizaciones) private cotizacionRepository: Repository<Cotizaciones>,@InjectRepository(Bitacora) private bitacoraRepository:Repository<Bitacora>,
  private readonly mailService: SendMailService,private readonly generarPdfService: PdfCotizacionService){}

  async create(cotizacion: CreateCotizacionesDto,idUsuarioReq) {

    //AGREGAMOS EL ID DEL USUARIO QUE AGREGO
    cotizacion.idUsuarioCot=idUsuarioReq

    //OBTENEMOS EL ULTIMO ID AGREGADO
    const [lastIdCotizacion] = await this.cotizacionRepository.find({
      order: {
        idCotizacion: 'DESC',
      },
      take: 1,
    });

    const numFolio = (lastIdCotizacion?.idCotizacion || 0) + 1

    cotizacion.folioCot='COT-'+numFolio.toString().padStart(8, '0')

    const newCotizacion= this.cotizacionRepository.create(cotizacion);
    const cotizacionSave=await this.cotizacionRepository.save(newCotizacion);

    if(!cotizacionSave){
      throw new HttpException('Error al registrar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'COTIZACIONES',idAccionB:1,idRegistroB:cotizacionSave.idCotizacion}
    this.registerBitacora(bitacora);

    return cotizacionSave;
  }

  findAll() {
    return this.cotizacionRepository.query(`SELECT idCotizacion,idTipoCotizacionCot,idUsuarioCot,nomUsuario,folioCot,nomClienteCot,mercanciaCot,transporteCot,monedaCot,sumaAseguradaCot,estadoMercanciaCot,sobredimensionadaCot,contactoCot,telefonoContactoCot,correoContactoCot,cuotaSeguroCot,ivaSeguroCot,costoSeguroCot,costoTotalSeguroCot,costoContenedorSecoCot,costoContenedorRefrigeradoCot,costoContenedorIsotanqueCot,calcularContenedorSecoCot,calcularContenedorRefrigeradoCot,calcularContenedorIsotanqueCot,fechaAltaCot,idEstatusCot,cuotaVisibleCot FROM cotizaciones LEFT JOIN usuarios ON cotizaciones.idUsuarioCot=usuarios.idUsuario WHERE idEstatusCot!=0 ORDER BY idCotizacion DESC`);
  }

  findAllActivasMercancia() {
    return this.cotizacionRepository.query(`SELECT idCotizacion,idTipoCotizacionCot,idUsuarioCot,nomUsuario,folioCot,nomClienteCot,mercanciaCot,transporteCot,monedaCot,sumaAseguradaCot,estadoMercanciaCot,sobredimensionadaCot,contactoCot,telefonoContactoCot,correoContactoCot,cuotaSeguroCot,ivaSeguroCot,costoSeguroCot,costoTotalSeguroCot,costoContenedorSecoCot,costoContenedorRefrigeradoCot,costoContenedorIsotanqueCot,calcularContenedorSecoCot,calcularContenedorRefrigeradoCot,calcularContenedorIsotanqueCot,fechaAltaCot,idEstatusCot,cuotaVisibleCot FROM cotizaciones LEFT JOIN usuarios ON cotizaciones.idUsuarioCot=usuarios.idUsuario WHERE idEstatusCot!=0 AND idEstatusCot!=3 AND (idTipoCotizacionCot=1 OR idTipoCotizacionCot=3) ORDER BY idCotizacion DESC`);
  }

  findAllActivasContenedor() {
    return this.cotizacionRepository.query(`SELECT idCotizacion,idTipoCotizacionCot,idUsuarioCot,nomUsuario,folioCot,nomClienteCot,mercanciaCot,transporteCot,monedaCot,sumaAseguradaCot,estadoMercanciaCot,sobredimensionadaCot,contactoCot,telefonoContactoCot,correoContactoCot,cuotaSeguroCot,ivaSeguroCot,costoSeguroCot,costoTotalSeguroCot,costoContenedorSecoCot,costoContenedorRefrigeradoCot,costoContenedorIsotanqueCot,calcularContenedorSecoCot,calcularContenedorRefrigeradoCot,calcularContenedorIsotanqueCot,fechaAltaCot,idEstatusCot,cuotaVisibleCot FROM cotizaciones LEFT JOIN usuarios ON cotizaciones.idUsuarioCot=usuarios.idUsuario WHERE idEstatusCot!=0 AND idEstatusCot!=3 AND (idTipoCotizacionCot=2 OR idTipoCotizacionCot=3) ORDER BY idCotizacion DESC`);
  }

  findAllId(idUsuario: number) {
    return this.cotizacionRepository.query(`SELECT idCotizacion,idTipoCotizacionCot,idUsuarioCot,nomUsuario,folioCot,nomClienteCot,mercanciaCot,transporteCot,monedaCot,sumaAseguradaCot,estadoMercanciaCot,sobredimensionadaCot,contactoCot,telefonoContactoCot,correoContactoCot,cuotaSeguroCot,ivaSeguroCot,costoSeguroCot,costoTotalSeguroCot,costoContenedorSecoCot,costoContenedorRefrigeradoCot,costoContenedorIsotanqueCot,calcularContenedorSecoCot,calcularContenedorRefrigeradoCot,calcularContenedorIsotanqueCot,fechaAltaCot,idEstatusCot,cuotaVisibleCot FROM cotizaciones LEFT JOIN usuarios ON cotizaciones.idUsuarioCot=usuarios.idUsuario WHERE idEstatusCot!=0 AND idUsuarioCot=${idUsuario} ORDER BY idCotizacion DESC`);
  }

  async findOneName(idCotizacion: number) {
    const cotizacionFound = await this.cotizacionRepository.query(`SELECT idCotizacion,idTipoCotizacionCot,idUsuarioCot,nomUsuario,folioCot,nomClienteCot,mercanciaCot,transporteCot,monedaCot,sumaAseguradaCot,estadoMercanciaCot,sobredimensionadaCot,contactoCot,telefonoContactoCot,correoContactoCot,cuotaSeguroCot,ivaSeguroCot,costoSeguroCot,costoTotalSeguroCot,costoContenedorSecoCot,costoContenedorRefrigeradoCot,costoContenedorIsotanqueCot,calcularContenedorSecoCot,calcularContenedorRefrigeradoCot,calcularContenedorIsotanqueCot,fechaAltaCot,idEstatusCot,cuotaVisibleCot FROM cotizaciones LEFT JOIN usuarios ON cotizaciones.idUsuarioCot=usuarios.idUsuario WHERE idCotizacion=${idCotizacion}`);

    const cotizacion = cotizacionFound[0];

    return cotizacion
  }

  async sendMail(idCotizacion: number,idUsuarioReq) {

    const cotizacion = await this.findOneName(idCotizacion);

    //CARGA
    let pdfBuffer
    if(cotizacion.idTipoCotizacionCot==1){

      //GENERAMOS EL PDF
      pdfBuffer = await this.generarPdfService.generarPdfCotizacionCarga(
        cotizacion
      );

    //CONTENEDOR
    }else if(cotizacion.idTipoCotizacionCot==2){

      //GENERAMOS EL PDF
      pdfBuffer = await this.generarPdfService.generarPdfCotizacionContenedor(
        cotizacion
      );

    //INTEGRAL
    }else if(cotizacion.idTipoCotizacionCot==3){

      //GENERAMOS EL PDF
      pdfBuffer = await this.generarPdfService.generarPdfCotizacionCompleta(
        cotizacion
      );

    }
    

    if(!pdfBuffer){
      throw new HttpException('No se genero el archivo', HttpStatus.NOT_FOUND);//codigo 404
    }

    //ENVIAMOS EL CORREO
    await this.mailService.sendCotizacionMail(
      cotizacion.correoContactoCot,
      pdfBuffer,
      cotizacion.folioCot
    );

    const cotizacionSave= await this.cotizacionRepository.update(
        { idCotizacion: cotizacion.idCotizacion }, // Criterio: donde el ID esté en la lista userIds
        { idEstatusCot: 2} // Valores a actualizar
    );

    if(!cotizacionSave){
      throw new HttpException('Error al editar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    return await this.findOneName(idCotizacion);
    
  }

  async downloadPdf(idCotizacion: number) {

    const cotizacion = await this.findOneName(idCotizacion);

    //CARGA
    let pdfBuffer
    if(cotizacion.idTipoCotizacionCot==1){

      //GENERAMOS EL PDF
      pdfBuffer = await this.generarPdfService.generarPdfCotizacionCarga(
        cotizacion
      );

    //CONTENEDOR
    }else if(cotizacion.idTipoCotizacionCot==2){

      //GENERAMOS EL PDF
      pdfBuffer = await this.generarPdfService.generarPdfCotizacionContenedor(
        cotizacion
      );

    //COMPLETA
    }else if(cotizacion.idTipoCotizacionCot==3){

      //GENERAMOS EL PDF
      pdfBuffer = await this.generarPdfService.generarPdfCotizacionCompleta(
        cotizacion
      );

    }

    if(!pdfBuffer){
      throw new HttpException('No se genero el archivo', HttpStatus.NOT_FOUND);//codigo 404
    }

    return pdfBuffer;
    
  }

  async update(id: number, cotizacion: UpdateCotizacionesDto,idUsuarioReq) {
    const cotizacionFound=await this.cotizacionRepository.findOne({
      where:{
        idCotizacion:id
      }
    });

    if(!cotizacionFound){
      throw new HttpException('La cotizacion no existe', HttpStatus.NOT_FOUND);//codigo 404
    }

    const cotizacionUpdate=Object.assign(cotizacionFound,cotizacion);
    const cotizacionSave= await this.cotizacionRepository.save(cotizacionUpdate);

    if(!cotizacionSave){
      throw new HttpException('Error al registrar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'COTIZACIONES',idAccionB:2,idRegistroB:id}
    this.registerBitacora(bitacora);

    return cotizacionSave;
  }

  async remove(id: number,idUsuarioReq) {
    const cotizacionFound=await this.cotizacionRepository.findOne({
      where:{
        idCotizacion:id
      }
    });

    if(!cotizacionFound){
      throw new HttpException('La cotizacion no existe', HttpStatus.NOT_FOUND);//codigo 404
    }

    const cotizacionSave= await this.cotizacionRepository.query(`UPDATE cotizaciones SET idEstatusCot=0 WHERE idCotizacion=${id}`);

    if(!cotizacionSave){
      throw new HttpException('Error al eliminar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'COTIZACIONES',idAccionB:5,idRegistroB:id}

    return this.registerBitacora(bitacora);
  }
  
  //REGISTRAR EN BITACORA
  registerBitacora(bitacora:RegisterBitacoraCotizacionesDto){
    const newBitacora= this.bitacoraRepository.create(bitacora);
    return this.bitacoraRepository.save(newBitacora);
  }
}
