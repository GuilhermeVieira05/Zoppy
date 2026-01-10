import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Client } from '../models/client'; 
import { PaginatedResponse } from '../models/paginated-result';

export interface FilterClientParams {
  limit?: number;
  offset?: number;
  name?: string;
  email?: string;
}

@Injectable({
  providedIn: 'root'
})
export class ClientService {

  private apiUrl = 'http://localhost:3000/api/clients';

  constructor(private http: HttpClient) { }

  getClients(filters?: FilterClientParams): Observable<PaginatedResponse<Client>> {
    let params = new HttpParams();

    if (filters) {
      if (filters.limit) params = params.set('limit', filters.limit);
      if (filters.offset) params = params.set('offset', filters.offset);
      if (filters.name)  params = params.set('name', filters.name);
      if (filters.email) params = params.set('email', filters.email);
    }

    return this.http.get<PaginatedResponse<Client>>(this.apiUrl, { params });
  }

  getClientById(id: string): Observable<Client> {
    return this.http.get<Client>(`${this.apiUrl}/${id}`);
  }

  createClient(clientData: Omit<Client, 'id'>): Observable<Client> {
    return this.http.post<Client>(this.apiUrl, clientData);
  }

  updateClient(id: string, clientData: Partial<Client>): Observable<Client> {
    return this.http.patch<Client>(`${this.apiUrl}/${id}`, clientData);
  }

  deleteClient(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}