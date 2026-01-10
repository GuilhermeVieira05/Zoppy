import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Product } from '../models/product';
import { PaginatedResponse } from '../models/paginated-result'; 

@Injectable({
  providedIn: 'root'
})
export class ProductService {
  private apiUrl = 'http://localhost:3000/api/products'; 

  constructor(private http: HttpClient) {}

  getProducts(filters: { name?: string, limit?: number, offset?: number }): Observable<PaginatedResponse<Product>> {
    let params = new HttpParams();
    if (filters.name) params = params.set('name', filters.name);
    params = params.set('limit', filters.limit ? filters.limit.toString() : '5');
    params = params.set('offset', filters.offset ? filters.offset.toString() : '0');

    return this.http.get<PaginatedResponse<Product>>(this.apiUrl, { params });
  }

  createProduct(data: Omit<Product, 'id'>): Observable<Product> {
    return this.http.post<Product>(this.apiUrl, data);
  }

  updateProduct(id: string, data: Partial<Product>): Observable<Product> {
    return this.http.patch<Product>(`${this.apiUrl}/${id}`, data);
  }

  deleteProduct(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}