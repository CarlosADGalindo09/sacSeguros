import { IsNotEmpty, IsString, MaxLength } from "class-validator";
import { PasswordSegura } from "./password.rules";

//EL USUARIO CAMBIA SU PROPIA CONTRASEÑA DESDE EL MENU DE SU PERFIL
export class CambiarPasswordDto {
    @IsString()
    @IsNotEmpty({ message: 'Captura tu contraseña actual' })
    @MaxLength(100)
    passwordActual!: string

    @PasswordSegura()
    passwordNueva!: string
}

export class CambiarPasswordSafelinkDto {
    @IsString()
    @IsNotEmpty({ message: 'Captura la contraseña de Safelink' })
    @MaxLength(35, { message: 'La contraseña de Safelink debe tener máximo 35 caracteres' })
    contrasenaSafelinkU!: string
}
