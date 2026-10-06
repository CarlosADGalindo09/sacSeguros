import { PartialType } from '@nestjs/mapped-types';
import { CreateFacturasPagoDto } from './create-facturas-pago.dto';

export class UpdateFacturasPagoDto extends PartialType(CreateFacturasPagoDto) {}
