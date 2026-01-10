import { Test, TestingModule } from '@nestjs/testing';
import { OrderService } from './order.service';
import { OrderRepository } from './repositories/order.repository';
import { ProductRepository } from '../product/repositories/product.repository';
import { BadRequestException, NotFoundException } from '@nestjs/common';

describe('OrderService', () => {
  let service: OrderService;
  let orderRepo: OrderRepository;
  let productRepo: ProductRepository;

  const mockOrderRepository = {
    createOrder: jest.fn(),
    findOrderById: jest.fn(),
    findAll: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
    save: jest.fn(),
    deleteItem: jest.fn(),
  };

  const mockProductRepository = {
    getProductById: jest.fn(),
    updateStock: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OrderService,
        { provide: OrderRepository, useValue: mockOrderRepository },
        { provide: ProductRepository, useValue: mockProductRepository },
      ],
    }).compile();

    service = module.get<OrderService>(OrderService);
    orderRepo = module.get<OrderRepository>(OrderRepository);
    productRepo = module.get<ProductRepository>(ProductRepository);
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('deve criar um pedido e reduzir o estoque dos produtos', async () => {
      const dto = {
        clientId: 'client-1',
        items: [{ productId: 'prod-1', quantity: 2 }]
      };

      const mockProduct = { id: 'prod-1', name: 'Produto 1', price: 100, stock: 10 };
      mockProductRepository.getProductById.mockResolvedValue(mockProduct);
      mockOrderRepository.createOrder.mockResolvedValue({ id: 'order-1', totalAmount: 200 });

      const result = await service.create(dto);

      // Verificações
      expect(mockProductRepository.updateStock).toHaveBeenCalledWith('prod-1', 8); // 10 - 2
      expect(mockOrderRepository.createOrder).toHaveBeenCalled();
      expect(result.totalAmount).toBe(200);
    });

    it('deve falhar se o estoque for insuficiente', async () => {
      const dto = {
        clientId: 'client-1',
        items: [{ productId: 'prod-1', quantity: 100 }]
      };

      const mockProduct = { id: 'prod-1', name: 'Produto 1', price: 100, stock: 10 };
      mockProductRepository.getProductById.mockResolvedValue(mockProduct);

      await expect(service.create(dto)).rejects.toThrow(BadRequestException);
      await expect(service.create(dto)).rejects.toThrow(/Estoque insuficiente/);
      
      expect(mockOrderRepository.createOrder).not.toHaveBeenCalled();
    });
  });

  describe('removeItem', () => {
    it('deve remover item do pedido e devolver o estoque ao produto', async () => {
      const mockOrder = {
        id: 'order-1',
        items: [
          { id: 'item-1', quantity: 5, product: { id: 'prod-1', price: 10 } }
        ],
        totalAmount: 50
      };

      const mockProduct = { id: 'prod-1', stock: 10 };

      mockOrderRepository.findOrderById.mockResolvedValue(mockOrder);
      mockProductRepository.getProductById.mockResolvedValue(mockProduct);
      mockOrderRepository.save.mockImplementation(order => order);

      await service.removeItem('order-1', 'item-1');

      // Verificações
      expect(mockProductRepository.updateStock).toHaveBeenCalledWith('prod-1', 15); // 10 + 5
      expect(mockOrderRepository.deleteItem).toHaveBeenCalledWith('item-1');
      expect(mockOrderRepository.save).toHaveBeenCalled();
      
      // O total deve ser recalculado para 0 pois o único item sumiu
      const savedOrder = mockOrderRepository.save.mock.calls[0][0];
      expect(savedOrder.totalAmount).toBe(0);
    });

    it('deve falhar se o item não pertencer ao pedido', async () => {
      mockOrderRepository.findOrderById.mockResolvedValue({ id: 'order-1', items: [] });

      await expect(service.removeItem('order-1', 'item-nao-existe')).rejects.toThrow(NotFoundException);
    });
  });

  describe('addItem', () => {
    it('deve adicionar novo item e calcular total corretamente', async () => {
      const mockOrder = {
        id: 'order-1',
        items: [],
        totalAmount: 0
      };
      const mockProduct = { id: 'prod-2', price: 50, stock: 20 };

      mockOrderRepository.findOrderById.mockResolvedValue(mockOrder);
      mockProductRepository.getProductById.mockResolvedValue(mockProduct);
      mockOrderRepository.save.mockImplementation(order => order);

      await service.addItem('order-1', { productId: 'prod-2', quantity: 2 });

      expect(mockProductRepository.updateStock).toHaveBeenCalledWith('prod-2', 18);
      
      const savedOrder = mockOrderRepository.save.mock.calls[0][0];
      expect(savedOrder.totalAmount).toBe(100); // 50 * 2
    });
  });
});