import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Order, CreateOrderInput } from '../models/order';
import { PaginatedResponse } from '../models/paginated-result';

@Injectable({
  providedIn: 'root'
})
export class OrderService {
  private apiUrl = 'http://localhost:3000/api/orders';

  constructor(private http: HttpClient) {}

  getOrders(filters: { clientId?: string, limit?: number, offset?: number }): Observable<PaginatedResponse<Order>> {
    let params = new HttpParams();
    
    if (filters.clientId) params = params.set('clientId', filters.clientId);
    params = params.set('limit', filters.limit?.toString() || '10');
    params = params.set('offset', filters.offset?.toString() || '0');

    return this.http.get<PaginatedResponse<Order>>(this.apiUrl, { params });
  }

  getOrderById(id: string): Observable<Order> {
    return this.http.get<Order>(`${this.apiUrl}/${id}`);
  }

  createOrder(data: CreateOrderInput): Observable<Order> {
    return this.http.post<Order>(this.apiUrl, data);
  }

  deleteOrder(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  addItem(orderId: string, item: { productId: string, quantity: number }): Observable<Order> {
    return this.http.post<Order>(`${this.apiUrl}/${orderId}/items`, item);
  }

  removeItem(orderId: string, itemId: string): Observable<Order> {
    return this.http.delete<Order>(`${this.apiUrl}/${orderId}/items/${itemId}`);
  }
}