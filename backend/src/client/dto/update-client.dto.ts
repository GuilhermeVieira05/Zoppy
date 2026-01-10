import { PartialType } from '@nestjs/mapped-types';
import { CreateClienteDto } from './create_cliente.dto';

export class UpdateClientDto extends PartialType(CreateClienteDto) {}