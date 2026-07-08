import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, ParseIntPipe, HttpStatus } from '@nestjs/common';
import { UsoCfdiService } from './uso-cfdi.service';
import { CreateUsoCfdiDto } from './dto/create-uso-cfdi.dto';
import { UpdateUsoCfdiDto } from './dto/update-uso-cfdi.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('uso-cfdi')
export class UsoCfdiController {
  constructor(private readonly usoCfdiService: UsoCfdiService) {}

  @Get()
  findAll() {
    return this.usoCfdiService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number) {
    return this.usoCfdiService.findOne(id);
  }

}
