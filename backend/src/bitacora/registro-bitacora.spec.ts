import { obtenerIp } from './registro-bitacora';

//SEG-15: LA IP SE TOMA DE req.ip (QUE RESPETA trust proxy), NO DEL ENCABEZADO QUE MANDA EL CLIENTE
describe('IP de la bitácora', () => {
  it('ignora un x-forwarded-for enviado por el cliente', () => {
    const req = {
      ip: '203.0.113.7',
      headers: { 'x-forwarded-for': '1.2.3.4' },
      socket: {},
    } as any;
    expect(obtenerIp(req)).toBe('203.0.113.7');
  });

  it('quita el prefijo IPv6 de una IPv4 y usa el socket si no hay req.ip', () => {
    expect(
      obtenerIp({ ip: '::ffff:10.0.0.5', headers: {}, socket: {} } as any),
    ).toBe('10.0.0.5');
    expect(
      obtenerIp({ headers: {}, socket: { remoteAddress: '10.0.0.9' } } as any),
    ).toBe('10.0.0.9');
    expect(obtenerIp({ headers: {}, socket: {} } as any)).toBeNull();
  });
});
