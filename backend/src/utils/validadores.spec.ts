import { plainToInstance } from 'class-transformer';
import { IsOptional, validateSync } from 'class-validator';
import { CorreoNormalizado, EsRfc } from './validadores';

//VAL-06
class Ficha {
  @EsRfc() rfc!: string;
  @CorreoNormalizado() correo!: string;
  @IsOptional() @CorreoNormalizado({ permitirVacio: true }) contacto?: string;
}

const revisar = (datos: Record<string, unknown>) => {
  const ficha = plainToInstance(Ficha, {
    rfc: 'ABC010101AB1',
    correo: 'a@b.com',
    ...datos,
  });
  return { ficha, campos: validateSync(ficha).map((e) => e.property) };
};

describe('validadores compartidos (VAL-06)', () => {
  it('acepta RFC de persona moral, física y genéricos, y los normaliza a mayúsculas sin espacios', () => {
    for (const rfc of [
      'ABC010101AB1',
      'ABCD991231XY9',
      'XAXX010101000',
      'XEXX010101000',
      'ÑA&010101AB1',
    ]) {
      expect([rfc, revisar({ rfc }).campos]).toEqual([rfc, []]);
    }
    expect(revisar({ rfc: '  abcd010101ab1 ' }).ficha.rfc).toBe(
      'ABCD010101AB1',
    );
  });

  it('rechaza RFC con símbolos, fecha imposible, longitud incorrecta o que no es texto', () => {
    for (const rfc of [
      'ABC-010101AB',
      'ABC011301AB1',
      'ABC010132AB1',
      'AB010101AB1',
      'ABCDE010101AB1',
      123456789012,
    ]) {
      expect([rfc, revisar({ rfc }).campos]).toEqual([rfc, ['rfc']]);
    }
  });

  it('correo: normaliza, rechaza números sin lanzar error y permite vacío solo donde se indica', () => {
    expect(revisar({ correo: '  Ana@Ejemplo.COM ' }).ficha.correo).toBe(
      'ana@ejemplo.com',
    );
    expect(revisar({ correo: 123 }).campos).toEqual(['correo']);
    expect(revisar({ correo: '' }).campos).toEqual(['correo']);
    expect(revisar({ contacto: '' }).campos).toEqual([]);
    expect(revisar({ contacto: 'no-es-correo' }).campos).toEqual(['contacto']);
  });
});
