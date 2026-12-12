import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseIntPipe,
  HttpStatus,
  UseGuards,
  Req,
} from '@nestjs/common';
import { ContenedoresService } from './contenedores.service';
import { CreateContenedoresDto } from './dto/create-contenedores.dto';
import { UpdateContenedoresDto } from './dto/update-contenedores.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('contenedores')
export class ContenedoresController {
  constructor(private readonly contenedoresService: ContenedoresService) {}

  @Get()
  findAll() {
    return this.contenedoresService.findAll();
  }
}
