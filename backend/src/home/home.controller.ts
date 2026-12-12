import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  ParseIntPipe,
  HttpStatus,
  UseInterceptors,
  UploadedFile,
  Req,
  ParseFilePipe,
  MaxFileSizeValidator,
  FileTypeValidator,
  HttpException,
} from '@nestjs/common';
import { HomeService } from './home.service';
import {
  CreateHomeDto,
  CreateHomeImgDto,
  CreateHomePdfDto,
} from './dto/create-home.dto';
import { UpdateHomeDto } from './dto/update-home.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import { SoloPersonalGuard } from 'src/auth/solo-personal.guard';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import {
  borrarArchivoHome,
  guardarArchivoHome,
  TOPE_ARCHIVO_BYTES,
} from './archivos-home';

@UseGuards(JwtAuthGuard)
@Controller('home')
export class HomeController {
  constructor(private readonly homeService: HomeService) {}

  @UseGuards(SoloPersonalGuard)
  @Post('img')
  @UseInterceptors(
    FileInterceptor('fileImagen', {
      storage: memoryStorage(),
      limits: { fileSize: TOPE_ARCHIVO_BYTES },
    }),
  )
  async uploadImg(
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({
            maxSize: 1024 * 1024 * 5,
            message: 'El tamaño de la imagen es mayor a 5 mb',
          }),
        ],
      }),
    )
    fileImagen: Express.Multer.File,
    @Body() img: CreateHomeImgDto,
    @Req() req,
  ) {
    const { userId } = req.user;

    const urlImagen = await guardarArchivoHome(fileImagen, 'imagen');

    const imagen = { urlImagen, nomImagen: img.nomImagen };

    try {
      return await this.homeService.uploadImg(imagen, userId);
    } catch (error) {
      await borrarArchivoHome(urlImagen);
      throw error;
    }
  }

  @UseGuards(SoloPersonalGuard)
  @Post('pdf')
  @UseInterceptors(
    FileInterceptor('filePdf', {
      storage: memoryStorage(),
      limits: { fileSize: TOPE_ARCHIVO_BYTES },
    }),
  )
  async uploadPdf(
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({
            maxSize: 1024 * 1024 * 5,
            message: 'El tamaño del pdf es mayor a 5 mb',
          }),
        ],
      }),
    )
    filePdf: Express.Multer.File,
    @Body() pdf: CreateHomePdfDto,
    @Req() req,
  ) {
    const { userId } = req.user;

    const urlPdf = await guardarArchivoHome(filePdf, 'pdf');

    const pdfVar = { urlPdf, nomPdf: pdf.nomPdf };

    try {
      return await this.homeService.uploadPdf(pdfVar, userId);
    } catch (error) {
      await borrarArchivoHome(urlPdf);
      throw error;
    }
  }

  @Get('img')
  findAllImg() {
    return this.homeService.findAllImg();
  }

  @Get('pdf')
  findAllPdf() {
    return this.homeService.findAllPdf();
  }

  @UseGuards(SoloPersonalGuard)
  @Delete('img/:id')
  removeImg(
    @Param(
      'id',
      new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE }),
    )
    id: number,
    @Req() req,
  ) {
    const { userId } = req.user;
    return this.homeService.removeImg(id, userId);
  }

  @UseGuards(SoloPersonalGuard)
  @Delete('pdf/:id')
  removePdf(
    @Param(
      'id',
      new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE }),
    )
    id: number,
    @Req() req,
  ) {
    const { userId } = req.user;
    return this.homeService.removePdf(id, userId);
  }
}
