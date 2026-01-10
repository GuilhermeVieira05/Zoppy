import { ConflictException, Injectable, BadRequestException } from "@nestjs/common";
import { ClientRepository } from "./repositories/client.repository";
import { FilterClientDto } from "./dto/filter_client.dto";
import { CreateClienteDto } from "./dto/create_cliente.dto";
import { UpdateClientDto } from "./dto/update-client.dto";

@Injectable()
export class ClientService {
    constructor(
        private readonly clientRepo: ClientRepository,
    ) {}

    async createClient(data: CreateClienteDto) {
        const cleanDocument = this.validateAndSanitizeDocument(data.document);
        
        try {
            const newCliente: CreateClienteDto = {
                ...data,
                phone: this.sanitizeString(data.phone), 
                document: cleanDocument
            };

            return await this.clientRepo.createClient(newCliente);
        } catch (error: any) {
            if (error.code === '23505') {
                if (error.detail && error.detail.includes('email')) {
                    throw new ConflictException('Email já cadastrado');
                }
                if (error.detail && error.detail.includes('document')) {
                    throw new ConflictException('Documento já cadastrado');
                }
            }
            throw error;
        }
    }

    findAll(filter: FilterClientDto) {
        return this.clientRepo.findAll(filter);
    }

    async findOne(id: string) {
        return await this.clientRepo.getClientById(id);
    }

    async update(id: string, updateClientDto: UpdateClientDto) {
        await this.findOne(id); 

        if (updateClientDto.document) {
            updateClientDto.document = this.validateAndSanitizeDocument(updateClientDto.document);
        }

        if (updateClientDto.phone) {
            updateClientDto.phone = this.sanitizeString(updateClientDto.phone);
        }
        
        return this.clientRepo.updateClient(id, updateClientDto);
    }

    async remove(id: string) {
        await this.findOne(id);
        return this.clientRepo.removeClient(id);
    }

    // --- Helpers Privados ---

    private sanitizeString(str: string): string {
        return str.replace(/\D/g, ''); 
    }

    private validateAndSanitizeDocument(document: string): string {
        const cleanDoc = this.sanitizeString(document);

        if (cleanDoc.length === 11) {
            if (!this.isValidCPF(cleanDoc)) {
                throw new BadRequestException('CPF inválido.');
            }
            return cleanDoc;
        } 
        
        if (cleanDoc.length === 14) {
            if (!this.isValidCNPJ(cleanDoc)) {
                throw new BadRequestException('CNPJ inválido.');
            }
            return cleanDoc;
        }

        throw new BadRequestException('Documento deve ter 11 (CPF) ou 14 (CNPJ) dígitos numéricos.');
    }

    private isValidCPF(cpf: string): boolean {
        if (/^(\d)\1+$/.test(cpf)) return false;

        let sum = 0;
        let remainder;

        // Validação do 1º Dígito
        for (let i = 1; i <= 9; i++) {
            sum = sum + parseInt(cpf.substring(i - 1, i)) * (11 - i);
        }
        remainder = (sum * 10) % 11;

        if ((remainder === 10) || (remainder === 11)) remainder = 0;
        if (remainder !== parseInt(cpf.substring(9, 10))) return false;

        // Validação do 2º Dígito
        sum = 0;
        for (let i = 1; i <= 10; i++) {
            sum = sum + parseInt(cpf.substring(i - 1, i)) * (12 - i);
        }
        remainder = (sum * 10) % 11;

        if ((remainder === 10) || (remainder === 11)) remainder = 0;
        if (remainder !== parseInt(cpf.substring(10, 11))) return false;

        return true;
    }

    private isValidCNPJ(cnpj: string): boolean {
        if (/^(\d)\1+$/.test(cnpj)) return false;

        // Validação do 1º Dígito
        let length = cnpj.length - 2;
        let numbers = cnpj.substring(0, length);
        const digits = cnpj.substring(length);
        let sum = 0;
        let pos = length - 7;

        for (let i = length; i >= 1; i--) {
            sum += parseInt(numbers.charAt(length - i)) * pos--;
            if (pos < 2) pos = 9;
        }

        let result = sum % 11;
        result = result < 2 ? 0 : 11 - result;
        if (result !== parseInt(digits.charAt(0))) return false;

        // Validação do 2º Dígito
        length = length + 1;
        numbers = cnpj.substring(0, length);
        sum = 0;
        pos = length - 7;

        for (let i = length; i >= 1; i--) {
            sum += parseInt(numbers.charAt(length - i)) * pos--;
            if (pos < 2) pos = 9;
        }

        result = sum % 11;
        result = result < 2 ? 0 : 11 - result;
        if (result !== parseInt(digits.charAt(1))) return false;

        return true;
    }
}