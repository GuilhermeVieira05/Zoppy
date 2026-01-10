import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Client } from "./entities/client.entity";
import { ClientController } from "./client.controller"; 
import { ClientService } from "./client.service";       

import { ClientRepository } from "./repositories/client.repository";
import { TypeOrmClientRepository } from "./repositories/typeorm-client.repository";

@Module({
    imports: [TypeOrmModule.forFeature([Client])],
    controllers: [ClientController],
    providers: [
        ClientService, 
        {
            provide: ClientRepository,
            useClass: TypeOrmClientRepository
        }
    ],
    exports: [ClientService]
})
export class ClienteModule {}