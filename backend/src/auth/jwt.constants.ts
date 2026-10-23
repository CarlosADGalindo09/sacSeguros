//LA FIRMA DEL JWT SE LEE DEL .env (SECRET_JWT) Y DEBE SER LA MISMA QUE USA EL MIDDLEWARE DEL FRONTEND
const getSecretJwt = (): string => {
    const secret = process.env.SECRET_JWT;

    if (!secret) {
        throw new Error('La variable de entorno SECRET_JWT no esta definida en el .env del backend');
    }

    return secret;
};

export const jwtConstants = {
    get secret(): string {
        return getSecretJwt();
    },
};
