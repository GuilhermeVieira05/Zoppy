import { Client } from './client';
import { Product } from './product';

export interface OrderItem {
  id?: string;
  product: Product;
  unitPrice: number;
  quantity: number;
}

export interface Order {
  id: string;
  client: Client;
  items: OrderItem[];
  totalAmount: number;
  status: 'PENDING' | 'PAID' | 'CANCELED'; 
  createdAt: Date;
}

export interface CreateOrderInput {
  clientId: string;
  items: {
    productId: string;
    quantity: number;
  }[];
}