import {
  VARIABLES_OBLIGATORIAS,
  avisosDeEntorno,
  erroresDeEntorno,
  validarEntorno,
} from './validar-entorno';

const completo = (): Record<string, string> => {
  const entorno: Record<string, string> = Object.fromEntries(
    VARIABLES_OBLIGATORIAS.map((nombre) => [nombre, 'valor']),
  );
  for (const nombre of [
    'HOST_FRONTEND',
    'HOST_BACKEND_IMG_EMAIL',
    'URL_LOGIN_API_SAFELINK',
    'URL_API_SAFELINK',
    'URL_SICOFI',
  ]) {
    entorno[nombre] = 'https://ejemplo.com';
  }
  entorno.NODE_ENV = 'production';
  entorno.SECRET_JWT = 'x'.repeat(40);
  return entorno;
};

describe('INF-05: validación del .env al arrancar', () => {
  it('un .env completo pasa sin errores ni avisos', () => {
    expect(erroresDeEntorno(completo())).toEqual([]);
    expect(avisosDeEntorno(completo())).toEqual([]);
  });

  it('nombra las variables obligatorias que faltan o están vacías, sin mostrar valores', () => {
    const entorno = completo();
    delete entorno.URL_SICOFI;
    entorno.RESEND_API_KEY = '  ';
    expect(() => validarEntorno(entorno)).toThrow(
      /Faltan variables obligatorias en el \.env: RESEND_API_KEY, URL_SICOFI/,
    );
  });

  it('revisa direcciones, números, ambiente, tipo de base y sincronización', () => {
    const entorno = {
      ...completo(),
      HOST_FRONTEND: 'sacseguros.cloud',
      PORT: 'abc',
      PUERTO_DB: '70000',
      NODE_ENV: 'prod',
      TIPO_DB: 'postgres',
      SINCRONIZAR_ESQUEMA: 'si',
    };
    const errores = erroresDeEntorno(entorno).join('\n');
    expect(errores).toMatch(/HOST_FRONTEND debe ser una dirección/);
    expect(errores).toMatch(/PORT debe ser un número entero/);
    expect(errores).toMatch(/PUERTO_DB debe ser un número entero/);
    expect(errores).toMatch(/NODE_ENV debe ser uno de/);
    expect(errores).toMatch(/TIPO_DB debe ser mysql o mariadb/);
    expect(errores).toMatch(/SINCRONIZAR_ESQUEMA debe ser true o false/);
    expect(errores).not.toMatch(/sacseguros\.cloud|abc|70000/);
  });

  it('un secreto corto solo genera aviso, para no dejar fuera de servicio a producción', () => {
    const entorno = { ...completo(), SECRET_JWT: 'corto' };
    expect(erroresDeEntorno(entorno)).toEqual([]);
    expect(avisosDeEntorno(entorno)[0]).toMatch(/SECRET_JWT tiene menos de 32/);
  });
});
