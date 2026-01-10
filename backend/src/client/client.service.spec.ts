import { Test, TestingModule } from '@nestjs/testing';
import { ClientService } from './client.service';
import { ClientRepository } from './repositories/client.repository';
import { CreateClienteDto } from './dto/create_cliente.dto';
import { BadRequestException, ConflictException } from '@nestjs/common';

describe('ClientService', () => {
  let service: ClientService;
  let repository: ClientRepository;

  const mockClientRepository = {
    createClient: jest.fn(),
    findAll: jest.fn(),
    getClientById: jest.fn(),
    updateClient: jest.fn(),
    removeClient: jest.fn(),
  };

  const CPF_VALIDO = '52998224725'; 

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ClientService,
        {
          provide: ClientRepository,
          useValue: mockClientRepository,
        },
      ],
    }).compile();

    service = module.get<ClientService>(ClientService);
    repository = module.get<ClientRepository>(ClientRepository);
    jest.clearAllMocks();
  });

  describe('Criação de Cliente - Validação de Documentos', () => {

    it('DEVE PASSAR quando o CPF for válido', async () => {
      const dto: CreateClienteDto = {
        name: 'Guilherme',
        email: 'gui@teste.com',
        phone: '11988887777',
        document: CPF_VALIDO, 
      };

      mockClientRepository.createClient.mockResolvedValue({ id: '1', ...dto });
      
      const result = await service.createClient(dto);
      expect(result).toBeDefined();
      expect(repository.createClient).toHaveBeenCalled();
    });


    it('DEVE BARRAR (Teste Verde) quando o CPF tem dígitos verificadores errados', async () => {
      const dto = { document: '12345678901' } as any; 

      await expect(service.createClient(dto)).rejects.toThrow(BadRequestException);
      await expect(service.createClient(dto)).rejects.toThrow('CPF inválido.');
      
      expect(repository.createClient).not.toHaveBeenCalled();
    });

    it('DEVE BARRAR (Teste Verde) quando o CPF tem todos os dígitos iguais', async () => {
      const dto = { document: '11111111111' } as any; 

      await expect(service.createClient(dto)).rejects.toThrow(BadRequestException);
      await expect(service.createClient(dto)).rejects.toThrow('CPF inválido.');
      expect(repository.createClient).not.toHaveBeenCalled();
    });

    it('DEVE BARRAR (Teste Verde) quando o CNPJ for matematicamente inválido', async () => {
      const dto = { document: '11222333000100' } as any;

      await expect(service.createClient(dto)).rejects.toThrow(BadRequestException);
      await expect(service.createClient(dto)).rejects.toThrow('CNPJ inválido.');
      expect(repository.createClient).not.toHaveBeenCalled();
    });

    it('DEVE BARRAR (Teste Verde) quando o documento não tem 11 nem 14 dígitos', async () => {
      const dto = { document: '12345678' } as any;

      await expect(service.createClient(dto)).rejects.toThrow(BadRequestException);
      await expect(service.createClient(dto)).rejects.toThrow('Documento deve ter 11 (CPF) ou 14 (CNPJ) dígitos numéricos.');
    });
  });

  describe('Criação de Cliente - Conflitos de Banco', () => {
    it('deve lançar ConflictException para e-mail duplicado', async () => {
      const dto: CreateClienteDto = {
        name: 'Teste',
        email: 'jaexiste@email.com',
        phone: '123',
        document: CPF_VALIDO 
      };

      const dbError = { code: '23505', detail: 'Key (email)=(jaexiste@email.com) already exists.' };
      mockClientRepository.createClient.mockRejectedValue(dbError);

      await expect(service.createClient(dto)).rejects.toThrow(ConflictException);
      await expect(service.createClient(dto)).rejects.toThrow('Email já cadastrado');
    });
  });

  describe('Sanitização', () => {
    it('deve limpar caracteres especiais do telefone e enviar limpo para o banco', async () => {
      const dto: CreateClienteDto = {
        name: 'A',
        email: 'a@a.com',
        phone: '(31) 9.8888-7777',
        document: CPF_VALIDO
      };

      mockClientRepository.createClient.mockResolvedValue({ id: '1', ...dto });
      await service.createClient(dto);

      expect(repository.createClient).toHaveBeenCalledWith(
        expect.objectContaining({ phone: '31988887777' })
      );
    });
  });
});