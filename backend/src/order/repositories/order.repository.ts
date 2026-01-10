import { SaveOrderInput } from "../dto/create-order.dto";
import { FilterOrderDto } from "../dto/filter-order.dto";
import { Order } from "../entities/order.entity";

export abstract class OrderRepository {
    abstract createOrder(data: SaveOrderInput): Promise<any>;
    abstract findOrderById(id: string): Promise<Order | null>;
    abstract findAll(filters: FilterOrderDto): Promise<Order[]>;
    abstract update(id: string, data: Partial<SaveOrderInput>): Promise<any>;
    abstract remove(id: string): Promise<void>;
    abstract save(order: Order): Promise<Order>; 
}