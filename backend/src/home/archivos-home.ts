import { HttpException, HttpStatus } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { promises as fs } from 'fs';
import { extname, join } from 'path';

//SEG-11: LOS ARCHIVOS DEL INICIO SE RECIBEN EN MEMORIA Y SOLO SE ESCRIBEN EN LA CARPETA PUBLICA DESPUES DE REVISAR
//LA EXTENSION Y LOS PRIMEROS BYTES (FIRMA). EL NOMBRE SE GENERA EN CADA PETICION (ANTES ERA UNA VARIABLE COMPARTIDA)

export const CARPETA_UPLOADS = './uploads';
//TOPE DE MEMORIA POR ARCHIVO. EL LIMITE QUE VE EL USUARIO (5 MB) LO REVISA ParseFilePipe CON SU MENSAJE
export const TOPE_ARCHIVO_BYTES = 1024 * 1024 * 6;

type TipoArchivo = { extension: string; firma: number[] };

const JPG: TipoArchivo = { extension: '.jpg', firma: [0xff, 0xd8, 0xff] };
const PNG: TipoArchivo = {
  extension: '.png',
  firma: [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a],
};
const PDF: TipoArchivo = {
  extension: '.pdf',
  firma: [0x25, 0x50, 0x44, 0x46, 0x2d],
}; // %PDF-

const TIPOS = {
  imagen: {
    extensiones: { '.jpg': JPG, '.jpeg': JPG, '.png': PNG } as Record<
      string,
      TipoArchivo
    >,
    mensaje: 'Solo se permiten archivos jpg, jpeg o png',
  },
  pdf: {
    extensiones: { '.pdf': PDF } as Record<string, TipoArchivo>,
    mensaje: 'Solo se permiten archivos pdf',
  },
};

const tieneFirma = (contenido: Buffer, firma: number[]) =>
  contenido.length >= firma.length &&
  firma.every((byte, i) => contenido[i] === byte);

//REVISA EL ARCHIVO Y LO ESCRIBE EN uploads. REGRESA LA URL PUBLICA (/uploads/campo-sufijo.ext)
export const guardarArchivoHome = async (
  archivo: Express.Multer.File,
  tipo: keyof typeof TIPOS,
): Promise<string> => {
  const { extensiones, mensaje } = TIPOS[tipo];
  const esperado = extensiones[extname(archivo.originalname).toLowerCase()];

  //409 COMO ANTES PARA UN TIPO NO PERMITIDO; AHORA TAMBIEN SI EL CONTENIDO NO CORRESPONDE A LA EXTENSION
  if (
    !esperado ||
    !archivo.buffer ||
    !tieneFirma(archivo.buffer, esperado.firma)
  ) {
    throw new HttpException(mensaje, HttpStatus.CONFLICT);
  }

  const nombre = `${archivo.fieldname}-${Date.now()}-${randomUUID()}${esperado.extension}`;
  await fs.mkdir(CARPETA_UPLOADS, { recursive: true });
  await fs.writeFile(join(CARPETA_UPLOADS, nombre), archivo.buffer, {
    flag: 'wx',
  });

  return `/uploads/${nombre}`;
};

//SI FALLA EL REGISTRO EN LA BASE, EL ARCHIVO YA ESCRITO SE BORRA PARA NO DEJARLO SUELTO
export const borrarArchivoHome = async (url: string) => {
  await fs.rm(join(CARPETA_UPLOADS, url.replace(/^\/uploads\//, '')), {
    force: true,
  });
};
