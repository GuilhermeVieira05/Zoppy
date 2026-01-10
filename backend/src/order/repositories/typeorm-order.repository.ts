import { Injectable } from "@nestjs/common";
import { OrderRepository } from "./order.repository";
import { SaveOrderInput } from "../dto/create-order.dto";
import { Order } from "../entities/order.entity";
import { Repository } from "typeorm/repository/Repository";
import { InjectRepository } from "@nestjs/typeorm/dist/common/typeorm.decorators";
import { FilterOrderDto } from "../dto/filter-order.dto";
import { FindOptionsWhere } from "typeorm";
import { PaginatedResult } from "src/client/dto/paginated-result.dto";

@Injectable()
export class TypeormOrderRepository implements OrderRepository {

    constructor(
        @InjectRepository(Order)
        private readonly orderRepo: Repository<Order>,
    ) {}
    
    async createOrder(data: SaveOrderInput): Promise<any> {

        const order = this.orderRepo.create({
            client: { id: data.clientId },
            items: data.items.map(item => ({
                product: item.product,
                quantity: item.quantity,
                unitPrice: item.unitPrice,
            })),
            totalAmount: data.totalAmount,
            status: 'PENDING',
        })

        return this.orderRepo.save(order);
    }

    async findOrderById(id: string): Promise<Order | null> {
        return this.orderRepo.findOne({
            where: { id },
            relations: ['items', 'items.product', 'client'],
        });
    }

    async findAll(filters: FilterOrderDto): Promise<PaginatedResult<Order>> {
        const { limit = 10, offset = 0, clientId, status } = filters;

        const where: FindOptionsWhere<Order> = {};

        if (clientId) {
            where.client = { id: clientId };
        }

        if (status) {
            where.status = status;
        }

        const [data, total] = await this.orderRepo.findAndCount({
            where,
            take: limit,
            skip: offset,
            order: {
                createdAt: "DESC",
            },
            relations: ['items', 'client'],
        });

        return { data, total };
    }

    async save(order: Order): Promise<Order> {
        return this.orderRepo.save(order);
    }

    async update(id: string, data: Partial<SaveOrderInput>): Promise<any> {
        return this.orderRepo.update(id, {
            totalAmount: data.totalAmount,
            status: data.status,
        });
    }
    async remove(id: string): Promise<void> {
        await this.orderRepo.delete(id);
    }

    async deleteItem(itemId: string): Promise<void> {
        await this.orderRepo.manager.delete('OrderItem', { id: itemId });
    }
}