import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { Order } from "./order.entity";
import { Product } from "../../product/entities/product.entity";
import { Exclude } from "class-transformer";

@Entity()
export class OrderItem {
    @PrimaryGeneratedColumn("uuid")
    id: string;

    @ManyToOne(() => Order, (order) => order.items, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'orderId' })
    @Exclude()
    order: Order;

    @Column()
    orderId: string;

    @ManyToOne(() => Product) 
    @JoinColumn({ name: 'productId' })
    product: Product;

    @Column()
    productId: string;

    @Column("decimal", { precision: 10, scale: 2 })
    unitPrice: number;

    @Column()
    quantity: number;
}