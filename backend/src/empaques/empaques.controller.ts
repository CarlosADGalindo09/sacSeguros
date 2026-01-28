import { Controller, Get, Post, Body, Patch, Param, Delete, ParseIntPipe, HttpStatus, UseGuards, Req } from '@nestjs/common';
import { EmpaquesService } from './empaques.service';
import { CreateEmpaquesDto } from './dto/create-empaques.dto';
import { UpdateEmpaquesDto } from './dto/update-empaques.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';

@Controller('empaques')
export class EmpaquesController {
  constructor(private readonly empaquesService: EmpaquesService) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  create(@Body() empaque: CreateEmpaquesDto,@Req() req) {
    const { userId }=req.user;
    return this.empaquesService.create(empaque,userId);
  }

  @UseGuards(JwtAuthGuard)
  @Get()
  findAll() {
    return this.empaquesService.findAll();
  }

  @UseGuards(JwtAuthGuard)
  @Get(':id')
  findOne(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number) {
    return this.empaquesService.findOne(id);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id')
  update(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number, @Body() empaque: UpdateEmpaquesDto,@Req() req) {
    const { userId }=req.user;
    return this.empaquesService.update(id, empaque,userId);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  remove(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number,@Req() req) {
    const { userId }=req.user;
    return this.empaquesService.remove(id,userId);
  }
}
