import { Injectable } from "@nestjs/common";
import { ClientRepository } from "./repositories/client.repository";
import { FilterClientDto } from "./dto/filter_client.dto";
import { CreateClienteDto } from "./dto/create_cliente.dto";
import { UpdateClientDto } from "./dto/update-client.dto";

@Injectable()
export class ClientService {
    constructor(
        private readonly clientRepo: ClientRepository,
    ) {}

    createClient(data: CreateClienteDto) {
        return this.clientRepo.createClient(data);
    }

    findAll(filter: FilterClientDto) {
        return this.clientRepo.findAll(filter);
    }

    findOne(id: string) {
        return this.clientRepo.getClientById(id);
    }

    async update(id: string, updateClientDto: UpdateClientDto) {
        await this.findOne(id);
        
        return this.clientRepo.updateClient(id, updateClientDto);
    }

    async remove(id: string) {
        await this.findOne(id);
        
        return this.clientRepo.removeClient(id);
    }
}