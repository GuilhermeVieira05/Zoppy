import { Injectable } from "@nestjs/common";
import { ClientRepository } from "./client.repository";
import { InjectRepository } from '@nestjs/typeorm';
import { Client } from "../entities/client.entity";
import { FindOptionsWhere, ILike, Repository } from "typeorm";
import { CreateClienteDto } from "../dto/create_cliente.dto";
import { FilterClientDto } from "../dto/filter_client.dto";
import { UpdateClientDto } from "../dto/update-client.dto";
import { PaginatedResult } from "../dto/paginated-result.dto";

@Injectable()
export class TypeOrmClientRepository implements ClientRepository {
    constructor(
        @InjectRepository(Client) 
        private readonly clientRepository: Repository<Client>,
    ){}

    async createClient(data: CreateClienteDto): Promise<Client> {
        const client = this.clientRepository.create(data);
        return this.clientRepository.save(client);
    }

    async getClientById(id: string): Promise<Client | null> {
        return this.clientRepository.findOneBy({id});
    }

    async findAll(filter: FilterClientDto): Promise<PaginatedResult<Client>> {
        const { limit = 10, offset = 0, name, email } = filter;

        const where: FindOptionsWhere<Client> = {};
        
        if (name) where.name = ILike(`%${name}%`);
        if (email) where.email = ILike(`%${email}%`);
        
        const [data, total] = await this.clientRepository.findAndCount({
            where,
            take: limit,
            skip: offset,
            order:{
                createdAt: "DESC"
            }
        });

        return { data, total };
    }

    async updateClient(id: string, data: UpdateClientDto): Promise<Client | null> {
        await this.clientRepository.update(id, data);
        return this.clientRepository.findOneBy({ id });
    }

    async removeClient(id: string): Promise<void> {
        await this.clientRepository.delete(id);
    }
}