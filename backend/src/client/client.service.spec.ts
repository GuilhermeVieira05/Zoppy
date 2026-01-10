// src/client/clients.service.spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { ClientService } from './client.service';
import { ClientRepository } from './repositories/client.repository';
import { CreateClienteDto } from './dto/create_cliente.dto';
import { Client } from './entities/client.entity';

const mockClientRepository = {
  createClient: jest.fn(),
  findAll: jest.fn(),
  getClientById: jest.fn(),
};

describe('ClientService', () => {
  let service: ClientService;
  let repository: typeof mockClientRepository;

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
    repository = module.get(ClientRepository);
  });

  it('deve estar definido', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('deve criar um cliente com sucesso', async () => {
      const dto: CreateClienteDto = {
        name: 'Guilherme',
        email: 'gui@email.com',
        phone: '3199999999',
        document: '12345678900',
      };

      // const resultEsperado: Client = {
        // id: 'uuid-fake-123',
        // ...dto,
      // };

      // mockClientRepository.createClient.mockResolvedValue(resultEsperado);

      const result = await service.createClient(dto);

      // expect(result).toEqual(resultEsperado);
      
      expect(repository.createClient).toHaveBeenCalledWith(dto);
      expect(repository.createClient).toHaveBeenCalledTimes(1);
    });
  });
});