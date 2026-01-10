import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { Client } from "../../client/entities/client.entity";
import { OrderItem } from "./orderItem.entity";

@Entity()
export class Order {
    @PrimaryGeneratedColumn("uuid")
    id: string;

    @ManyToOne(() => Client, (client) => client.orders)
    @JoinColumn({ name: 'clientId' }) 
    client: Client;

    @Column()
    clientId: string;

    @OneToMany(() => OrderItem, (item) => item.order, { cascade: true, orphanedRowAction: 'delete', eager: true })
    items: OrderItem[];

    @Column()
    status: string;

    @Column("decimal")
    totalAmount: number;

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;
}