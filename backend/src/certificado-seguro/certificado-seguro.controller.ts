import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Req, ParseIntPipe, HttpStatus, UseInterceptors, UploadedFile, ParseFilePipe, MaxFileSizeValidator, HttpException } from '@nestjs/common';
import { CertificadoSeguroService } from './certificado-seguro.service';
import { CreateCertificadoSeguroDto } from './dto/create-certificado-seguro.dto';
import { UpdateCertificadoSeguroDto } from './dto/update-certificado-seguro.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
let uniqueSuffixPdf;

@UseGuards(JwtAuthGuard)
@Controller('certificado-seguro')
export class CertificadoSeguroController {
  constructor(private readonly certificadoSeguroService: CertificadoSeguroService) {}

  @Post()
  create(@Body() certificadoSeguro: CreateCertificadoSeguroDto,@Req() req) {
    const { userId }=req.user;
    return this.certificadoSeguroService.create(certificadoSeguro,userId);
  }

  @Get()
  findAll() {
    return this.certificadoSeguroService.findAll();
  }

  @Get(':id')//BUSCAMOS LOS CERTIFICADOS CON EL ID DEL SEGURO
  findAllByIdSeguro(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) idSeguro: number) {
    return this.certificadoSeguroService.findAllByIdSeguro(idSeguro);
  }

   @Get('verify-certificado/:certificado') //VERIFICAMOS SI EL CERTIFICADO EXISTE
  findOneContenedor(@Param('certificado') certificado: string) {
    return this.certificadoSeguroService.findOneCertificado(certificado);
  }

  /* @Patch('certificados/:id')
  updateCertificados(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number, @Body() certificadoSeguro: UpdateCertificadoSeguroDto,@Req() req) {
    const { userId }=req.user;
    return this.certificadoSeguroService.updateCertificados(id, certificadoSeguro,userId);
  } */

  @Patch('certificados/:id')
    @UseInterceptors(FileInterceptor('archivoUnoCS',{
      storage: diskStorage({
          destination: './uploads',
          filename: (req, file, callback) => {
            uniqueSuffixPdf = Date.now() + '-' + Math.round(Math.random() * 1e9);
            const ext = extname(file.originalname);
            callback(null, `${file.fieldname}-${uniqueSuffixPdf}${ext}`);
          },
        }),
        fileFilter: (req, file, callback) => {
          if (!file.originalname.match(/\.(pdf)$/)) {
            //throw new HttpException('Solo se permiten archivos jpg, jpeg o png', HttpStatus.CONFLICT);
          }
          callback(null, true);
        } 
    }))
    uploadPdf(@UploadedFile(
      new ParseFilePipe({
        validators:[
          new MaxFileSizeValidator({ maxSize: 1024 * 1024 * 5,message:'El tamaño del pdf es mayor a 5mb'}),
        ]
      }) 
    ) filePdf:Express.Multer.File,@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) idCertificadoSeguro: number,@Body() pdf: UpdateCertificadoSeguroDto,@Req() req) {
      const { userId }=req.user;
  
      if (!filePdf.originalname.match(/\.(pdf)$/)) {
        throw new HttpException('Solo se permiten archivos pdf', HttpStatus.CONFLICT);
      } 
      const ext = extname(filePdf.originalname);
  
      const pdfVar = {urlArchivoUnoCS:`/uploads/${filePdf.fieldname}-${uniqueSuffixPdf}${ext}`,certificadoUnoCS:pdf.certificadoUnoCS,fechaSubioCertificadoCS:pdf.fechaSubioCertificadoCS,idEstatusCS:pdf.idEstatusCS}
  
      return this.certificadoSeguroService.uploadPdf(idCertificadoSeguro,pdfVar,userId);
    }




  @Patch('delete/:id')
  updateDelete(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number, @Body() certificadoSeguro: UpdateCertificadoSeguroDto,@Req() req) {
    const { userId }=req.user;
    return this.certificadoSeguroService.updateDelete(id, certificadoSeguro,userId);
  }

  @Patch('facturas/:id')
  updateFacturas(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number, @Body() certificadoSeguro: UpdateCertificadoSeguroDto,@Req() req) {
    const { userId }=req.user;
    return this.certificadoSeguroService.updateFacturas(id, certificadoSeguro,userId);
  }

  /* @Delete(':id')
  remove(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number,@Req() req) {
    const { userId }=req.user;
    return this.certificadoSeguroService.remove(id,userId);
  } */
}
