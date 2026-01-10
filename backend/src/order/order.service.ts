import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateOrderDto, SaveOrderInput } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { OrderRepository } from './repositories/order.repository';
import { AddOrderItemDto } from './dto/add-order-item.dto';
import { FilterOrderDto } from './dto/filter-order.dto'; 
import { ProductRepository } from '../product/repositories/product.repository';

@Injectable()
export class OrderService {

  constructor(
    private readonly orderRepo: OrderRepository,
    private readonly productRepo: ProductRepository,
  ) {}

  async create(createOrderDto: CreateOrderDto) {
    const { clientId, items } = createOrderDto;
    let totalAmount = 0;
    const itemsToSave = [];

    for (const item of items) {
      const product = await this.productRepo.getProductById(item.productId);
      
      if (!product) {
        throw new NotFoundException(`Produto ${item.productId} não encontrado`);
      }

      if (product.stock < item.quantity) {
        throw new BadRequestException(`Estoque insuficiente para o produto ${product.name}`);
      }

      product.stock -= item.quantity;
      await this.productRepo.updateStock(product.id, product.stock);

      totalAmount += Number(product.price) * item.quantity;

      itemsToSave.push({
        product: product,
        quantity: item.quantity,
        unitPrice: Number(product.price),
      });
    }

    const orderData: SaveOrderInput = {
      clientId,
      items: itemsToSave,
      totalAmount: totalAmount,
    };

    return this.orderRepo.createOrder(orderData);    
  }

  async findAll(filters: FilterOrderDto) {
    return this.orderRepo.findAll(filters);
  }

  async findOne(id: string) {
    const order = await this.orderRepo.findOrderById(id);
    if (!order) {
        throw new NotFoundException(`Pedido #${id} não encontrado`);
    }
    return order;
  }

  async update(id: string, updateOrderDto: UpdateOrderDto) {
    await this.findOne(id);
    
    return this.orderRepo.update(id, updateOrderDto as any);
  }

  async remove(id: string) {
    const order = await this.findOne(id);

    for (const item of order.items) {
        if (item.product && item.product.id) {
            const product = await this.productRepo.getProductById(item.product.id);
            if (product) {
                const newStock = product.stock + item.quantity;
                await this.productRepo.updateStock(product.id, newStock);
            }
        }
    }

    return this.orderRepo.remove(id);
  }

  async addItem(orderId: string, orderItem: AddOrderItemDto) {
    const order = await this.orderRepo.findOrderById(orderId);

    if (!order) {
      throw new NotFoundException(`Pedido não encontrado`);
    }

    const product = await this.productRepo.getProductById(orderItem.productId);
    if (!product) throw new NotFoundException('Produto não encontrado');

    const existingItem = order.items.find(item => item.product.id === product.id);

    if (product.stock < orderItem.quantity) {
      throw new BadRequestException(
       `Estoque insuficiente. Temos apenas ${product.stock}, você pediu mais ${orderItem.quantity}.`
      );
    }

    product.stock -= orderItem.quantity;
    await this.productRepo.updateStock(product.id, product.stock);

    if (existingItem) {
      existingItem.quantity += orderItem.quantity;
      existingItem.unitPrice = product.price; 
    } else {
      order.items.push({
        product,
        quantity: orderItem.quantity,
        unitPrice: product.price,
        orderId: order.id, 
      } as any);
    }

    order.totalAmount = this.calculateTotal(order.items);

    return this.orderRepo.save(order);
  }

  async removeItem(orderId: string, itemId: string) {
   const order = await this.orderRepo.findOrderById(orderId);
    if (!order) throw new NotFoundException('Pedido não encontrado');

    const itemIndex = order.items.findIndex(item => item.id === itemId);
    if (itemIndex === -1) {
       throw new NotFoundException('Item não está neste pedido');
    }

    const itemToRemove = order.items[itemIndex];
    
    const product = await this.productRepo.getProductById(itemToRemove.product.id);
    if (product) {
        product.stock += itemToRemove.quantity;
        await this.productRepo.updateStock(product.id, product.stock);
    }

    await this.orderRepo.deleteItem(itemId); 

    order.items.splice(itemIndex, 1);
    order.totalAmount = this.calculateTotal(order.items);

    return this.orderRepo.save(order);
  }

  private calculateTotal(items: any[]): number {
    return items.reduce((sum, item) => {
      return sum + (Number(item.quantity) * Number(item.unitPrice));
    }, 0);
  }
}