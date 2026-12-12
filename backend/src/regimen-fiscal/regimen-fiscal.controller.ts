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
import { RegimenFiscalService } from './regimen-fiscal.service';
import { CreateRegimenFiscalDto } from './dto/create-regimen-fiscal.dto';
import { UpdateRegimenFiscalDto } from './dto/update-regimen-fiscal.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('regimen-fiscal')
export class RegimenFiscalController {
  constructor(private readonly regimenFiscalService: RegimenFiscalService) {}

  @Get()
  findAll() {
    return this.regimenFiscalService.findAll();
  }
}
