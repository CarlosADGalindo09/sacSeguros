import { Controller, Get, Post, Body, Patch, Param, Delete, ParseIntPipe, HttpStatus, UseGuards, Req } from '@nestjs/common';
import { FormaViajaService } from './forma-viaja.service';
import { CreateFormaViajaDto } from './dto/create-forma-viaja.dto';
import { UpdateFormaViajaDto } from './dto/update-forma-viaja.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';

@Controller('forma-viaja')
export class FormaViajaController {
  constructor(private readonly formaViajaService: FormaViajaService) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  create(@Body() formaViaja: CreateFormaViajaDto,@Req() req) {
    const { userId }=req.user;
    return this.formaViajaService.create(formaViaja,userId);
  }

  @UseGuards(JwtAuthGuard)
  @Get()
  findAll() {
    return this.formaViajaService.findAll();
  }

  @UseGuards(JwtAuthGuard)
  @Get(':id')
  findOne(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number) {
    return this.formaViajaService.findOne(id);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id')
  update(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number, @Body() formaViaja: UpdateFormaViajaDto,@Req() req) {
    const { userId }=req.user;
    return this.formaViajaService.update(id, formaViaja,userId);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  remove(@Param('id', new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE })) id: number,@Req() req) {
    const { userId }=req.user;
    return this.formaViajaService.remove(id,userId);
  }
}
