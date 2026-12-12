import { ParseArrayPipe, Type } from '@nestjs/common';

//UN @Body() DE TIPO ARREGLO (Dto[]) NO SE VALIDA CON EL ValidationPipe GLOBAL: TYPESCRIPT BORRA EL TIPO DEL
//ELEMENTO AL COMPILAR. ESTE PIPE VALIDA CADA ELEMENTO CON SU DTO Y LAS MISMAS OPCIONES QUE EL PIPE GLOBAL (main.ts)
export const validarArreglo = <T>(dto: Type<T>) =>
  new ParseArrayPipe({
    items: dto,
    whitelist: true,
    forbidNonWhitelisted: true,
  });
