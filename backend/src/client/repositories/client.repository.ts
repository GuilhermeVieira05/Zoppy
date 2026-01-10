import { CreateClienteDto } from "../dto/create_cliente.dto";
import { FilterClientDto } from "../dto/filter_client.dto";
import { PaginatedResult } from "../dto/paginated-result.dto";
import { UpdateClientDto } from "../dto/update-client.dto";
import { Client } from "../entities/client.entity";

export abstract class ClientRepository {
    abstract createClient(data: CreateClienteDto): Promise<Client>;
    abstract getClientById(id: string): Promise<Client | null>;
    abstract findAll(filter: FilterClientDto): Promise<PaginatedResult<Client>>;
    abstract updateClient(id: string, data: UpdateClientDto): Promise<Client | null>;
    abstract removeClient(id: string): Promise<void>;
}