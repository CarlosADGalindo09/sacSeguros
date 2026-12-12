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
import { ComoditiesService } from './comodities.service';
import { CreateComodityDto } from './dto/create-comodity.dto';
import { UpdateComodityDto } from './dto/update-comodity.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('comodities')
export class ComoditiesController {
  constructor(private readonly comoditiesService: ComoditiesService) {}

  @Get()
  findAll() {
    return this.comoditiesService.findAll();
  }

  @Get('get-commodity-safelink/:mercancia')
  findIdCommoditySafelink(@Param('mercancia') mercancia: string, @Req() req) {
    const { userId } = req.user;

    return this.comoditiesService.findIdCommoditySafelink(mercancia, userId);
  }
}
