import { Module } from '@nestjs/common';
import { SumasAseguradasContenedorService } from './sumas-aseguradas-contenedor.service';
import { SumasAseguradasContenedorController } from './sumas-aseguradas-contenedor.controller';
import { JwtStrategy } from 'src/auth/jwt.strategy';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SumasAseguradasContenedor } from './entities/sumas-aseguradas-contenedor.entity';

@Module({
  imports: [TypeOrmModule.forFeature([SumasAseguradasContenedor])],
  controllers: [SumasAseguradasContenedorController],
  providers: [SumasAseguradasContenedorService, JwtStrategy],
})
export class SumasAseguradasContenedorModule {}
