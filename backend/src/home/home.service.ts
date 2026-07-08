import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { CreateHomeDto,CreateHomeImgDto,CreateHomePdfDto } from './dto/create-home.dto';
import { UpdateHomeDto } from './dto/update-home.dto';
import * as fs from 'fs';
import * as path from 'path';
import { InjectRepository } from '@nestjs/typeorm';
import { Home, HomeImagen, HomePdf } from './entities/home.entity';
import { Repository } from 'typeorm';
import { Bitacora } from 'src/bitacora/entities/bitacora.entity';
import { RegisterBitacoraHomeDto } from './dto/register-bitacora-home.dts';

@Injectable()
export class HomeService {

  constructor(@InjectRepository(HomeImagen) private homeImgRepository:Repository<HomeImagen>,
  @InjectRepository(HomePdf) private homePdfRepository:Repository<HomePdf>,
  @InjectRepository(Bitacora) private bitacoraRepository:Repository<Bitacora>){}

  async uploadImg(img:CreateHomeImgDto,idUsuarioReq:number) {
    const newImagen= this.homeImgRepository.create(img);
    const imagenSave=await this.homeImgRepository.save(newImagen);

    if(!imagenSave){
      throw new HttpException('Error al registrar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'HOME IMAGEN',idAccionB:1,idRegistroB:imagenSave.idImagen}
    return this.registerBitacora(bitacora);
  }

  async uploadPdf(pdf:CreateHomePdfDto,idUsuarioReq:number) {
    const newPdf= this.homePdfRepository.create(pdf);
    const pdfSave=await this.homePdfRepository.save(newPdf);

    if(!pdfSave){
      throw new HttpException('Error al registrar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'HOME PDF',idAccionB:1,idRegistroB:pdfSave.idPdf}
    return this.registerBitacora(bitacora);
  }

  async findAllImg() {
    const imagenes = await this.homeImgRepository.find();

    return imagenes.map(img => ({
      ...img,
      urlImagen:`${process.env.HOST_BACKEND}${img.urlImagen}`
    }));
  }

  async findAllPdf() {
    const pdfs = await this.homePdfRepository.find();

    return pdfs.map(pdf => ({
      ...pdf,
      urlPdf:`${process.env.HOST_BACKEND}${pdf.urlPdf}`
    }));
  }

  findOne(id: number) {
    return `This action returns a #${id} home`;
  }

  async removeImg(id: number,idUsuarioReq:number) {
    const imagenFound=await this.homeImgRepository.findOneBy({idImagen:id});

    if(!imagenFound){
      throw new HttpException('La imagen no existe', HttpStatus.NOT_FOUND);//codigo 404
    }

    // RUTA FISICA DEL ARCHIVO
    const filePath = path.join(process.cwd(), imagenFound.urlImagen);

    // VERIFICAR SI EXISTE
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    const imagenSave=await this.homeImgRepository.query(`DELETE FROM home_imagen WHERE idImagen=${id}`);

    if(!imagenSave){
      throw new HttpException('Error al eliminar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'HOME IMAGEN',idAccionB:5,idRegistroB:id}
    return this.registerBitacora(bitacora);
  }

  async removePdf(id: number,idUsuarioReq:number) {
    const pdfFound=await this.homePdfRepository.findOneBy({idPdf:id});

    if(!pdfFound){
      throw new HttpException('El PDF no existe', HttpStatus.NOT_FOUND);//codigo 404
    }

    // RUTA FISICA DEL ARCHIVO
    const filePath = path.join(process.cwd(), pdfFound.urlPdf);

    // VERIFICAR SI EXISTE
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    const pdfSave=await this.homePdfRepository.query(`DELETE FROM home_pdf WHERE idPdf=${id}`);

    if(!pdfSave){
      throw new HttpException('Error al eliminar', HttpStatus.SERVICE_UNAVAILABLE);//codigo 503
    }

    const bitacora={idUsuarioB:idUsuarioReq,nomTablaB:'HOME PDF',idAccionB:5,idRegistroB:id}
    return this.registerBitacora(bitacora);
  }

  //REGISTRAR EN BITACORA
  registerBitacora(bitacora:RegisterBitacoraHomeDto){
    const newBitacora= this.bitacoraRepository.create(bitacora);
    return this.bitacoraRepository.save(newBitacora);
  }
}
