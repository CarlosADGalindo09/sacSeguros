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
} from '@nestjs/common';
import { TransportesService } from './transportes.service';
import { CreateTransportesDto } from './dto/create-transportes.dto';
import { UpdateTransportesDto } from './dto/update-transporte.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('transportes')
export class TransportesController {
  constructor(private readonly transportesService: TransportesService) {}

  @Get()
  findAll() {
    return this.transportesService.findAll();
  }
}
