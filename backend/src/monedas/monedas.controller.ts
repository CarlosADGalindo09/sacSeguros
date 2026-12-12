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
import { MonedasService } from './monedas.service';
import { CreateMonedasDto } from './dto/create-monedas.dto';
import { UpdateMonedasDto } from './dto/update-monedas.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('monedas')
export class MonedasController {
  constructor(private readonly monedasService: MonedasService) {}

  @Get()
  findAll() {
    return this.monedasService.findAll();
  }
}
