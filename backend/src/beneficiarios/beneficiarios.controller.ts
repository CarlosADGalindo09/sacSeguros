import { Controller, Get, Post, Body, Patch, Param, Delete, Req, ParseIntPipe, HttpStatus, UseGuards } from '@nestjs/common';
import { BeneficiariosService } from './beneficiarios.service';
import { CreateBeneficiariosDto } from './dto/create-beneficiarios.dto';
import { UpdateBeneficiariosDto } from './dto/update-beneficiarios.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('beneficiarios')
export class BeneficiariosController {
  constructor(private readonly beneficiariosService: BeneficiariosService) {}

  @Post() //CREAMOS EL BENEFICIARIO
  create(@Body() beneficiario: CreateBeneficiariosDto,@Req() req) {
    const { userId }=req.user;
    beneficiario.idUsuarioB=userId;
    return this.beneficiariosService.create(beneficiario,userId);
  }

  @Get()  //OBTENEMOS TODOS LOS BENEFICIARIOS
  findAll() {
    return this.beneficiariosService.findAll();
  }

  @Get(':id') //OBTENEMOS TODOS LOS BENEFICIARIOS DE CIERTO CLIENTE
  findAllId(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number) {
    return this.beneficiariosService.findAllId(id);
  } 

  @Get('deducible-safelink/:id')  //ACTIVAMOS O DESACTIVAMOS EL DEDUCIBLE 
  deducibleSafelink(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number,@Req() req) {
    const { userId }=req.user;
    return this.beneficiariosService.deducibleSafelink(id,userId);
  } 

  /* @Get('seguros/:id')
  findAllIdSeguros(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number) {
    return this.beneficiariosService.findAllIdSeguros(id);
  } */

  @Patch(':id') //ACTUALIZAMOS DATOS DEL BENEFICIARIO
  update(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number, @Body() beneficiario: UpdateBeneficiariosDto,@Req() req) {
    const { userId }=req.user;
    return this.beneficiariosService.update(id, beneficiario,userId);
  }

  @Delete(':id')  //ELIMINAMOS EL BENAFICIARIO
  remove(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number,@Req() req) {
    const { userId }=req.user;
    return this.beneficiariosService.remove(id,userId);
  }
}
