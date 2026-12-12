//LA FIRMA DEL JWT SE LEE DEL .env (SECRET_JWT). SOLO EL BACKEND LA CONOCE: EL FRONTEND YA NO LA USA (SEG-18)
const getSecretJwt = (): string => {
  const secret = process.env.SECRET_JWT;

  if (!secret) {
    throw new Error(
      'La variable de entorno SECRET_JWT no esta definida en el .env del backend',
    );
  }

  return secret;
};

export const jwtConstants = {
  get secret(): string {
    return getSecretJwt();
  },
};

//SEG-22: EL TOKEN DE SESION DICE QUIEN LO EMITIO Y PARA QUE ES. UN TOKEN FIRMADO CON EL MISMO SECRETO PARA OTRA COSA NO SIRVE COMO SESION
export const JWT_EMISOR = 'sac-api';
export const JWT_DESTINO = 'sac-sesion';

export const opcionesFirmaSesion = () => ({
  expiresIn: '1d' as const,
  issuer: JWT_EMISOR,
  audience: JWT_DESTINO,
});
