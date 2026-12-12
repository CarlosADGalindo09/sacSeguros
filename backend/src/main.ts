import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { NestExpressApplication } from '@nestjs/platform-express';
import { configurarAplicacion } from './api/configurar-aplicacion';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  //SEGURIDAD, COOKIES, CORS, VALIDACION, ARCHIVOS ESTATICOS, PREFIJO, VERSIONES Y FORMATO DE ERRORES
  configurarAplicacion(app);

  await app.listen(process.env.PORT ?? 4000); //await app.listen(3000,'ipServidor'); para quitar el localhost
}
bootstrap();
