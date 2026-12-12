import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Req,
  ParseIntPipe,
  HttpStatus,
} from '@nestjs/common';
import { PerfilesService } from './perfiles.service';
import { CreatePerfilesDto } from './dto/create-perfiles.dto';
import { UpdatePerfilesDto } from './dto/update-perfiles.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import { PermisoGuard, RequierePermiso } from './permiso.guard';

const PERMISO_ROLES = '/configuracion/roles';

@UseGuards(JwtAuthGuard, PermisoGuard)
@Controller('perfiles')
export class PerfilesController {
  constructor(private readonly perfilesService: PerfilesService) {}

  @Get() //LISTA DE PERFILES, SE USA TAMBIEN EN EL FORMULARIO DE USUARIOS
  findAll() {
    return this.perfilesService.findAll();
  }

  @RequierePermiso(PERMISO_ROLES)
  @Get('modulos') //CATALOGO DE MODULOS QUE SE PUEDEN ASIGNAR A UN PERFIL
  getModulos() {
    return this.perfilesService.getModulos();
  }

  @RequierePermiso(PERMISO_ROLES)
  @Post()
  create(@Body() perfil: CreatePerfilesDto, @Req() req) {
    const { userId } = req.user;
    return this.perfilesService.create(perfil, userId);
  }

  @RequierePermiso(PERMISO_ROLES)
  @Patch(':id')
  update(
    @Param(
      'id',
      new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE }),
    )
    id: number,
    @Body() perfil: UpdatePerfilesDto,
    @Req() req,
  ) {
    const { userId } = req.user;
    return this.perfilesService.update(id, perfil, userId);
  }

  @RequierePermiso(PERMISO_ROLES)
  @Delete(':id')
  remove(
    @Param(
      'id',
      new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE }),
    )
    id: number,
    @Req() req,
  ) {
    const { userId } = req.user;
    return this.perfilesService.remove(id, userId);
  }
}
