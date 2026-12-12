import {
  BadGatewayException,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { SendMailService } from '../cotizaciones/utils/send-cotizacion-mail.service';
import { SendSolicitudMailService } from '../seguros/utils/send-solicitud-mail.service';
import { errorDeEnvio, exigirEnvio, registrarEnvio } from './respuesta-resend';

//ERR-02: RESEND REGRESA LOS RECHAZOS EN response.error SIN LANZAR EXCEPCION
describe('Respuesta de Resend', () => {
  const rechazo = {
    data: null,
    error: { name: 'validation_error', message: 'Invalid `to` field' },
  };
  const aceptado = { data: { id: 'abc' }, error: null };

  //CLAVE FALSA SOLO PARA CONSTRUIR EL CLIENTE; EL ENVIO SE SIMULA Y NO SALE A INTERNET
  beforeAll(() => {
    process.env.RESEND_API_KEY ??= 're_prueba';
  });

  beforeEach(() => {
    jest.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined);
    jest.spyOn(Logger.prototype, 'log').mockImplementation(() => undefined);
    jest.spyOn(console, 'error').mockImplementation(() => undefined);
  });
  afterEach(() => jest.restoreAllMocks());

  it('exigirEnvio responde 502 si Resend rechaza el correo', () => {
    expect(() => exigirEnvio(rechazo, 'prueba')).toThrow(BadGatewayException);
    expect(exigirEnvio(aceptado, 'prueba')).toBe(aceptado);
  });

  it('registrarEnvio no interrumpe la operación', () => {
    expect(registrarEnvio(rechazo, 'prueba')).toBe(rechazo);
    expect(Logger.prototype.error).toHaveBeenCalled();
  });

  it('errorDeEnvio conserva el 502 y convierte lo demás en 500', () => {
    const http = new BadGatewayException('x');
    expect(errorDeEnvio(http)).toBe(http);
    expect(errorDeEnvio(new Error('red'))).toBeInstanceOf(
      InternalServerErrorException,
    );
  });

  it('la cotización no se da por enviada si Resend la rechaza', async () => {
    const servicio = new SendMailService();
    (servicio as any).resend = {
      emails: { send: jest.fn().mockResolvedValue(rechazo) },
    };
    await expect(
      servicio.sendCotizacionMail(
        'correo@prueba.com',
        Buffer.from('pdf'),
        'COT-1',
      ),
    ).rejects.toBeInstanceOf(BadGatewayException);
  });

  it('la notificación interna rechazada no hace fallar el alta de la solicitud', async () => {
    const servicio = new SendSolicitudMailService();
    (servicio as any).resend = {
      emails: { send: jest.fn().mockResolvedValue(rechazo) },
    };
    await expect(servicio.sendSolicitudMail({} as any)).resolves.toBe(rechazo);
  });

  it('SEG-16: el correo de solicitud escapa los datos que captura el cliente', async () => {
    const servicio = new SendSolicitudMailService();
    const send = jest.fn().mockResolvedValue(aceptado);
    (servicio as any).resend = { emails: { send } };
    await servicio.sendSolicitudMail({
      idTipoSolicitudSeg: 17980,
      nomCliente: 'CLIENTE',
      nomClienteBase: 'BASE',
      numGuiaSeg: '<b>x</b><a href="http://falso">aqui</a>',
      nomBeneficiario: 'B',
    } as any);
    const html: string = send.mock.calls[0][0].html;
    expect(html).toContain(
      '&lt;b&gt;x&lt;/b&gt;&lt;a href=&quot;http://falso&quot;&gt;',
    );
    expect(html).not.toContain('<a href="http://falso">');
  });
});
