import { httpProveedor } from './http-proveedores';
import {
  GetTokenSafeLinkService,
  limpiarCacheTokenSafelink,
  vencimientoDelToken,
} from './get-token-safelink.service';
import { ThrowErrorService } from './throw-error.service';
import { Usuarios } from 'src/usuarios/entities/usuarios.entity';

//REN-06: CACHE DEL TOKEN DE SAFELINK
const jwtCon = (exp?: number) => {
  const parte = (o: object) =>
    Buffer.from(JSON.stringify(o)).toString('base64url');
  return `${parte({ alg: 'HS256' })}.${parte(exp === undefined ? {} : { exp })}.firma`;
};
const usuario = (contrasenaSafelinkU = 'clave') =>
  ({
    idPerfilU: 2,
    correoU: 'sac@ejemplo.com',
    contrasenaSafelinkU,
  }) as Usuarios;

describe('GetTokenSafeLinkService (REN-06)', () => {
  const servicio = new GetTokenSafeLinkService(new ThrowErrorService());
  let post: jest.SpyInstance;
  const responder = (token: string) =>
    post.mockResolvedValue({ data: { token } });

  beforeEach(() => {
    limpiarCacheTokenSafelink();
    delete process.env.TOKEN_SAFELINK_CACHE_SEGUNDOS;
    post = jest.spyOn(httpProveedor, 'post');
  });
  afterEach(() => post.mockRestore());

  it('reutiliza el token mientras no vence y respeta el margen de 60 s', async () => {
    const token = jwtCon(Math.floor(Date.now() / 1000) + 3600);
    responder(token);
    expect(await servicio.getTokenSafeLink(usuario())).toBe(token);
    expect(await servicio.getTokenSafeLink(usuario())).toBe(token);
    expect(post).toHaveBeenCalledTimes(1);

    limpiarCacheTokenSafelink();
    responder(jwtCon(Math.floor(Date.now() / 1000) + 30));
    await servicio.getTokenSafeLink(usuario());
    await servicio.getTokenSafeLink(usuario());
    expect(post).toHaveBeenCalledTimes(3);
  });

  it('sin vencimiento en el token, o con el cache apagado, inicia sesión cada vez como antes', async () => {
    responder('token-opaco');
    await servicio.getTokenSafeLink(usuario());
    await servicio.getTokenSafeLink(usuario());
    expect(post).toHaveBeenCalledTimes(2);

    process.env.TOKEN_SAFELINK_CACHE_SEGUNDOS = '0';
    responder(jwtCon(Math.floor(Date.now() / 1000) + 3600));
    await servicio.getTokenSafeLink(usuario());
    await servicio.getTokenSafeLink(usuario());
    expect(post).toHaveBeenCalledTimes(4);
  });

  it('una contraseña distinta usa otra sesión y las peticiones simultáneas comparten un solo inicio', async () => {
    responder(jwtCon(Math.floor(Date.now() / 1000) + 3600));
    await Promise.all([
      servicio.getTokenSafeLink(usuario()),
      servicio.getTokenSafeLink(usuario()),
      servicio.getTokenSafeLink(usuario()),
    ]);
    expect(post).toHaveBeenCalledTimes(1);
    await servicio.getTokenSafeLink(usuario('otra'));
    expect(post).toHaveBeenCalledTimes(2);
  });

  it('un error al iniciar sesión no se guarda', async () => {
    post.mockRejectedValueOnce(
      Object.assign(new Error('x'), { response: { status: 401, data: {} } }),
    );
    await expect(servicio.getTokenSafeLink(usuario())).rejects.toBeDefined();
    responder(jwtCon(Math.floor(Date.now() / 1000) + 3600));
    await servicio.getTokenSafeLink(usuario());
    expect(post).toHaveBeenCalledTimes(2);
  });

  it('lee exp solo de un JWT bien formado', () => {
    expect(vencimientoDelToken(jwtCon(100))).toBe(100_000);
    expect(vencimientoDelToken('a.b')).toBeNull();
    expect(vencimientoDelToken('a.@@@.c')).toBeNull();
    expect(vencimientoDelToken(undefined)).toBeNull();
  });
});
