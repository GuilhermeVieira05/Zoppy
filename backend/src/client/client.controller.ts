import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from "@nestjs/common";
import { ClientService } from "./client.service";
import { CreateClienteDto } from "./dto/create_cliente.dto";
import { FilterClientDto } from "./dto/filter_client.dto";
import { UpdateClientDto } from "./dto/update-client.dto";

@Controller('clients')
export class ClientController {
    constructor(private readonly clientsService: ClientService) {}

    @Post()
    createClient(@Body() createClienteDto: CreateClienteDto) {
        return this.clientsService.createClient(createClienteDto);
    }

    @Get()
    findAll(@Query() filters: FilterClientDto) {
        return this.clientsService.findAll(filters);
    }

    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.clientsService.findOne(id);
    }

    @Patch(':id')
    update(@Param('id') id: string, @Body() updateClientDto: UpdateClientDto) {
        return this.clientsService.update(id, updateClientDto);
    }

    @Delete(':id')
    remove(@Param('id') id: string) {
        return this.clientsService.remove(id);
    }
}