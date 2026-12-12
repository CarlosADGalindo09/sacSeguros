import { Controller, Get, UseGuards } from '@nestjs/common';
import { MotivoCancelacionService } from './motivo-cancelacion.service';
import { CreateMotivoCancelacionDto } from './dto/create-motivo-cancelacion.dto';
import { UpdateMotivoCancelacionDto } from './dto/update-motivo-cancelacion.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('motivo-cancelacion')
export class MotivoCancelacionController {
  constructor(
    private readonly motivoCancelacionService: MotivoCancelacionService,
  ) {}

  @Get()
  findAll() {
    return this.motivoCancelacionService.findAll();
  }
}
