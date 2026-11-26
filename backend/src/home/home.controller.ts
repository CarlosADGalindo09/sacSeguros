import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, ParseIntPipe, HttpStatus, UseInterceptors, UploadedFile, Req, ParseFilePipe, MaxFileSizeValidator, FileTypeValidator, HttpException } from '@nestjs/common';
import { HomeService } from './home.service';
import { CreateHomeDto,CreateHomeImgDto,CreateHomePdfDto } from './dto/create-home.dto';
import { UpdateHomeDto } from './dto/update-home.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
let uniqueSuffixImg,uniqueSuffixPdf;

@UseGuards(JwtAuthGuard)
@Controller('home')
export class HomeController {
  constructor(private readonly homeService: HomeService) {}

  @Post('img')
  @UseInterceptors(FileInterceptor('fileImagen',{
    storage: diskStorage({
        destination: './uploads',
        filename: (req, file, callback) => {
          uniqueSuffixImg = Date.now() + '-' + Math.round(Math.random() * 1e9);
          const ext = extname(file.originalname);
          callback(null, `${file.fieldname}-${uniqueSuffixImg}${ext}`);
        },
      }),
      fileFilter: (req, file, callback) => {
        if (!file.originalname.match(/\.(jpg|jpeg|png)$/)) {
          //throw new HttpException('Solo se permiten archivos jpg, jpeg o png', HttpStatus.CONFLICT);
        }
        callback(null, true);
      } 
  }))
  uploadImg(@UploadedFile(
    new ParseFilePipe({
      validators:[
        new MaxFileSizeValidator({ maxSize: 1024 * 1024 * 5,message:'El tamaño de la imagen es mayor a 5 mb'}),
      ]
    }) 
  ) fileImagen:Express.Multer.File,@Body() img: CreateHomeImgDto,@Req() req) {
    const { userId }=req.user;

    if (!fileImagen.originalname.match(/\.(jpg|JPG|jpeg|JPEG|png|PNG)$/)) {
      throw new HttpException('Solo se permiten archivos jpg, jpeg o png', HttpStatus.CONFLICT);
    } 

    const ext = extname(fileImagen.originalname);

    const imagen = {urlImagen:`/uploads/${fileImagen.fieldname}-${uniqueSuffixImg}${ext}`,nomImagen:img.nomImagen}

    return this.homeService.uploadImg(imagen,userId);
  }

  @Post('pdf')
  @UseInterceptors(FileInterceptor('filePdf',{
    storage: diskStorage({
        destination: './uploads',
        filename: (req, file, callback) => {
          uniqueSuffixPdf = Date.now() + '-' + Math.round(Math.random() * 1e9);
          const ext = extname(file.originalname);
          callback(null, `${file.fieldname}-${uniqueSuffixPdf}${ext}`);
        },
      }),
      fileFilter: (req, file, callback) => {
        if (!file.originalname.match(/\.(pdf|PDF)$/)) {
          //throw new HttpException('Solo se permiten archivos jpg, jpeg o png', HttpStatus.CONFLICT);
        }
        callback(null, true);
      } 
  }))
  uploadPdf(@UploadedFile(
    new ParseFilePipe({
      validators:[
        new MaxFileSizeValidator({ maxSize: 1024 * 1024 * 5,message:'El tamaño del pdf es mayor a 5 mb'}),
      ]
    }) 
  ) filePdf:Express.Multer.File,@Body() pdf: CreateHomePdfDto,@Req() req) {
    const { userId }=req.user;

    if (!filePdf.originalname.match(/\.(pdf)$/)) {
      throw new HttpException('Solo se permiten archivos pdf', HttpStatus.CONFLICT);
    } 
    const ext = extname(filePdf.originalname);

    const pdfVar = {urlPdf:`/uploads/${filePdf.fieldname}-${uniqueSuffixPdf}${ext}`,nomPdf:pdf.nomPdf}

    return this.homeService.uploadPdf(pdfVar,userId);
  }

  @Get('img')
  findAllImg() {
    return this.homeService.findAllImg();
  }

  @Get('pdf')
  findAllPdf() {
    return this.homeService.findAllPdf();
  }

  @Delete('img/:id')
  removeImg(@Param('id') id: number,@Req() req) {
    const { userId }=req.user;
    return this.homeService.removeImg(id,userId);
  }

  @Delete('pdf/:id')
  removePdf(@Param('id') id: number,@Req() req) {
    const { userId }=req.user;
    return this.homeService.removePdf(id,userId);
  }
}
