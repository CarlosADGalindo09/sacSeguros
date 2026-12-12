import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import {
  CreateHomeDto,
  CreateHomeImgDto,
  CreateHomePdfDto,
} from './dto/create-home.dto';
import { UpdateHomeDto } from './dto/update-home.dto';
import * as fs from 'fs';
import * as path from 'path';
import { InjectRepository } from '@nestjs/typeorm';
import { Home, HomeImagen, HomePdf } from './entities/home.entity';
import { Repository } from 'typeorm';
import { BitacoraService } from 'src/bitacora/bitacora.service';

@Injectable()
export class HomeService {
  constructor(
    @InjectRepository(HomeImagen)
    private homeImgRepository: Repository<HomeImagen>,
    @InjectRepository(HomePdf) private homePdfRepository: Repository<HomePdf>,
    readonly bitacoraService: BitacoraService,
  ) {}

  async uploadImg(img: CreateHomeImgDto, idUsuarioReq: number) {
    const newImagen = this.homeImgRepository.create(img);
    const imagenSave = await this.homeImgRepository.save(newImagen);

    if (!imagenSave) {
      throw new HttpException(
        'Error al registrar la imagen',
        HttpStatus.SERVICE_UNAVAILABLE,
      ); //codigo 503
    }

    const bitacora = {
      idUsuarioB: idUsuarioReq,
      nomTablaB: 'HOME IMAGEN',
      idAccionB: 1,
      idRegistroB: imagenSave.idImagen,
    };
    return this.bitacoraService.registerBitacora(bitacora);
  }

  async uploadPdf(pdf: CreateHomePdfDto, idUsuarioReq: number) {
    const newPdf = this.homePdfRepository.create(pdf);
    const pdfSave = await this.homePdfRepository.save(newPdf);

    if (!pdfSave) {
      throw new HttpException(
        'Error al registrar el PDF',
        HttpStatus.SERVICE_UNAVAILABLE,
      ); //codigo 503
    }

    const bitacora = {
      idUsuarioB: idUsuarioReq,
      nomTablaB: 'HOME PDF',
      idAccionB: 1,
      idRegistroB: pdfSave.idPdf,
    };
    return this.bitacoraService.registerBitacora(bitacora);
  }

  async findAllImg() {
    const imagenes = await this.homeImgRepository.find();

    return imagenes.map((img) => ({
      ...img,
      //RUTA RELATIVA AL API (EJ. /uploads/archivo.png); EL FRONTEND LE ANTEPONE LA URL DEL API
      urlImagen: img.urlImagen,
    }));
  }

  async findAllPdf() {
    const pdfs = await this.homePdfRepository.find();

    return pdfs.map((pdf) => ({
      ...pdf,
      //RUTA RELATIVA AL API (EJ. /uploads/archivo.pdf); EL FRONTEND LE ANTEPONE LA URL DEL API
      urlPdf: pdf.urlPdf,
    }));
  }

  async removeImg(id: number, idUsuarioReq: number) {
    const imagenFound = await this.homeImgRepository.findOneBy({
      idImagen: id,
    });

    if (!imagenFound) {
      throw new HttpException('La imagen no existe', HttpStatus.NOT_FOUND); //codigo 404
    }

    // RUTA FISICA DEL ARCHIVO
    const filePath = path.join(process.cwd(), imagenFound.urlImagen);

    // VERIFICAR SI EXISTE
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    const imagenSave = await this.homeImgRepository.query(
      `DELETE FROM home_imagen WHERE idImagen=?`,
      [id],
    );

    if (!imagenSave) {
      throw new HttpException(
        'Error al eliminar la imagen',
        HttpStatus.SERVICE_UNAVAILABLE,
      ); //codigo 503
    }

    const bitacora = {
      idUsuarioB: idUsuarioReq,
      nomTablaB: 'HOME IMAGEN',
      idAccionB: 5,
      idRegistroB: id,
    };
    return this.bitacoraService.registerBitacora(bitacora);
  }

  async removePdf(id: number, idUsuarioReq: number) {
    const pdfFound = await this.homePdfRepository.findOneBy({ idPdf: id });

    if (!pdfFound) {
      throw new HttpException('El PDF no existe', HttpStatus.NOT_FOUND); //codigo 404
    }

    // RUTA FISICA DEL ARCHIVO
    const filePath = path.join(process.cwd(), pdfFound.urlPdf);

    // VERIFICAR SI EXISTE
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    const pdfSave = await this.homePdfRepository.query(
      `DELETE FROM home_pdf WHERE idPdf=?`,
      [id],
    );

    if (!pdfSave) {
      throw new HttpException(
        'Error al eliminar el PDF',
        HttpStatus.SERVICE_UNAVAILABLE,
      ); //codigo 503
    }

    const bitacora = {
      idUsuarioB: idUsuarioReq,
      nomTablaB: 'HOME PDF',
      idAccionB: 5,
      idRegistroB: id,
    };
    return this.bitacoraService.registerBitacora(bitacora);
  }
}
