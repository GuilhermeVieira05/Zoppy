import { Test, TestingModule } from '@nestjs/testing';
import { ProductService } from './product.service';
import { ProductRepository } from './repositories/product.repository';
import { NotFoundException } from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto';

describe('ProductService', () => {
  let service: ProductService;
  let repository: ProductRepository;

  const mockProductRepository = {
    createProduct: jest.fn(),
    findAll: jest.fn(),
    getProductById: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProductService,
        {
          provide: ProductRepository,
          useValue: mockProductRepository,
        },
      ],
    }).compile();

    service = module.get<ProductService>(ProductService);
    repository = module.get<ProductRepository>(ProductRepository);
    jest.clearAllMocks();
  });

  it('deve estar definido', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('deve criar um produto com sucesso', async () => {
      const dto: CreateProductDto = {
        name: 'iPhone 15',
        description: 'Apple Smartphone',
        price: 8000,
        stock: 10,
      };

      mockProductRepository.createProduct.mockResolvedValue({ id: 'uuid', ...dto });

      const result = await service.create(dto);

      expect(result.id).toBe('uuid');
      expect(repository.createProduct).toHaveBeenCalledWith(dto);
    });
  });

  describe('findAll', () => {
    it('deve lançar BadRequestException se o preço mínimo for maior que o máximo', async () => {
      const filters = { minPrice: 100, maxPrice: 50 };

    await expect(service.findAll(filters)).rejects.toThrow('O preço mínimo não pode ser maior que o preço máximo');
      
      expect(repository.findAll).not.toHaveBeenCalled();
    });

    it('deve chamar o repositório quando os filtros de preço estiverem corretos', async () => {
      const filters = { minPrice: 50, maxPrice: 100 };
      mockProductRepository.findAll.mockResolvedValue({ data: [], total: 0 });

      await service.findAll(filters);

      expect(repository.findAll).toHaveBeenCalledWith(filters);
    });
  });

  describe('findOne', () => {
    it('deve retornar o produto se ele existir', async () => {
      const product = { id: '1', name: 'Teclado' };
      mockProductRepository.getProductById.mockResolvedValue(product);

      const result = await service.findOne('1');

      expect(result).toEqual(product);
      expect(repository.getProductById).toHaveBeenCalledWith('1');
    });

    it('deve lançar NotFoundException se o produto não for encontrado', async () => {
      mockProductRepository.getProductById.mockResolvedValue(null);

      await expect(service.findOne('999')).rejects.toThrow(
        new NotFoundException('Produto 999 não encontrado'),
      );
    });
  });

  describe('update', () => {
    it('deve atualizar o produto se ele existir', async () => {
      const dto = { name: 'Mouse Gamer' };
      // Simula que o findOne (usado internamente) achou o produto
      mockProductRepository.getProductById.mockResolvedValue({ id: '1' });
      mockProductRepository.update.mockResolvedValue({ id: '1', ...dto });

      const result = await service.update('1', dto);

      expect(result.name).toBe('Mouse Gamer');
      expect(repository.update).toHaveBeenCalledWith('1', dto);
    });

    it('deve falhar ao atualizar produto inexistente', async () => {
      mockProductRepository.getProductById.mockResolvedValue(null);

      await expect(service.update('999', {})).rejects.toThrow(NotFoundException);
      expect(repository.update).not.toHaveBeenCalled();
    });
  });

  describe('remove', () => {
    it('deve remover o produto se ele existir', async () => {
      mockProductRepository.getProductById.mockResolvedValue({ id: '1' });
      mockProductRepository.remove.mockResolvedValue(undefined);

      await service.remove('1');

      expect(repository.remove).toHaveBeenCalledWith('1');
    });

    it('deve falhar ao remover produto inexistente', async () => {
      mockProductRepository.getProductById.mockResolvedValue(null);

      await expect(service.remove('999')).rejects.toThrow(NotFoundException);
      expect(repository.remove).not.toHaveBeenCalled();
    });
  });
});