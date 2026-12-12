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
  Res,
} from '@nestjs/common';
import { CarreterasService } from './carreteras.service';
import { CreateCarreterasDto } from './dto/create-carreteras.dto';
import { UpdateCarreterasDto } from './dto/update-carreteras.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('carreteras')
export class CarreterasController {
  constructor(private readonly carreterasService: CarreterasService) {}

  @Get()
  findAll() {
    return this.carreterasService.findAll();
  }
}
