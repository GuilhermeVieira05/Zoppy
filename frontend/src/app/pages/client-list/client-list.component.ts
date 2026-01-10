import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Observable, BehaviorSubject, combineLatest, of } from 'rxjs';
import { debounceTime, distinctUntilChanged, switchMap, startWith, tap, map, catchError } from 'rxjs/operators';

import { ClientService } from '../../services/client.service';
import { Client } from '../../models/client'; 
import { PaginatedResponse } from '../../models/paginated-result'; 
import { ClientCardComponent } from '../../components/client-card/client-card.component';

import { ClientFormData, CreateClientModalComponent } from '../../components/create-client-modal/create-client-modal.component';
import { ConfirmationModalComponent } from '../../components/confirmation-modal/confirmation-modal.component';

import { NgIconComponent, provideIcons } from '@ng-icons/core';
import { lucidePlus, lucideSearch, lucideUserX } from '@ng-icons/lucide';
import { PaginationComponent } from '../../components/pagination/pagination.component';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-client-list',
  standalone: true,
  imports: [
    CommonModule, 
    ClientCardComponent, 
    NgIconComponent, 
    ReactiveFormsModule,
    CreateClientModalComponent,
    ConfirmationModalComponent,
    PaginationComponent,
  ],
  viewProviders: [provideIcons({ lucidePlus, lucideSearch, lucideUserX })],
  templateUrl: './client-list.component.html',
})
export class ClientListComponent implements OnInit {
  
  clients$!: Observable<Client[]>;
  searchControl = new FormControl('');
  
  refresh$ = new BehaviorSubject<void>(undefined);
  
  currentPage$ = new BehaviorSubject<number>(1);
  itemsPerPage$ = new BehaviorSubject<number>(5);
  totalItems = 0;   
  pageSizeOptions = [5, 10, 20, 50];
  
  skeletonItems = new Array(5); 

  showCreateModal = false;
  showDeleteModal = false;
  clientToDeleteId: string | null = null;
  
  clientToEdit: Client | null = null; 

  constructor(
    private clientService: ClientService,
    private toastService: ToastService
  ) {}

  ngOnInit(): void {
    this.searchControl.valueChanges.pipe(
      debounceTime(400),
      distinctUntilChanged()
    ).subscribe(() => {
      this.currentPage$.next(1);
    });

    this.clients$ = combineLatest([
      this.searchControl.valueChanges.pipe(startWith('')),
      this.currentPage$,
      this.itemsPerPage$,
      this.refresh$ 
    ]).pipe(
      switchMap(([searchTerm, page, limit, _]) => {
        
        const offset = (page - 1) * limit;

        return this.clientService.getClients({ 
          name: searchTerm || '',
          limit: limit,
          offset: offset
        }).pipe(
          tap((response: PaginatedResponse<Client>) => {
            this.totalItems = response.total;
          }),
          map((response: PaginatedResponse<Client>) => {
            return response.data;
          }),
          catchError(err => {
            console.error('Erro ao buscar clientes', err);
            this.toastService.error('Erro ao carregar lista de clientes.');
            this.totalItems = 0;
            return of([]); 
          })
        );
      })
    );
  }

  // --- Handlers de Paginação ---

  onPageChange(page: number) {
    this.currentPage$.next(page);
    window.scrollTo({ top: 0, behavior: 'smooth' }); 
  }

  onPageSizeChange(newSize: number) {
    this.itemsPerPage$.next(newSize);
    this.currentPage$.next(1);
  }

  // --- Lógica de Criação / Edição ---

  openCreateModal() {
    this.clientToEdit = null;
    this.showCreateModal = true;
  }

  handleEditRequest(client: Client) {
    this.clientToEdit = client;
    this.showCreateModal = true;
  }
  
  closeModal() {
    this.showCreateModal = false;
    this.clientToEdit = null;
  }

  handleSaveClient(clientData: ClientFormData) {
    if (this.clientToEdit) {
      this.clientService.updateClient(this.clientToEdit.id, clientData).subscribe({
        next: () => {
          this.closeModal();
          this.refresh$.next(); 
          this.toastService.success('Cliente atualizado com sucesso!');
        },
        error: (err) => this.handleError(err, 'atualizar')
      });
    } else {
      this.clientService.createClient(clientData).subscribe({
        next: () => {
          this.closeModal(); 
          this.refresh$.next(); 
          this.toastService.success('Cliente cadastrado com sucesso!');
        },
        error: (err) => this.handleError(err, 'criar')
      });
    }
  }

  private handleError(err: any, action: string) {
    if (err.status === 409) {
      this.toastService.error('Já existe um cliente com este e-mail ou documento.');
    } else if (err.status === 400) {
      const msg = err.error?.message;
      if (msg && typeof msg === 'string') {
          this.toastService.error(msg);
      } else if (Array.isArray(msg)) {
          this.toastService.error(msg[0]); 
      } else {
          this.toastService.error('Dados inválidos. Verifique os campos.');
      }
    } else {
      console.error(`Erro ao ${action} cliente`, err);
      this.toastService.error(`Erro inesperado ao ${action} cliente.`);
    }
  }

  // --- Lógica de Deleção ---

  handleDeleteRequest(id: string) {
    this.clientToDeleteId = id;
    this.showDeleteModal = true;
  }

  confirmDelete() {
    if (!this.clientToDeleteId) return;

    this.clientService.deleteClient(this.clientToDeleteId).subscribe({
      next: () => {
        this.showDeleteModal = false; 
        this.clientToDeleteId = null; 
        this.refresh$.next(); 
        this.toastService.success('Cliente removido com sucesso.');
      },
      error: (err) => {
        console.error('Erro ao deletar', err);
        this.toastService.error('Erro ao deletar cliente.');
        this.showDeleteModal = false;
      }
    });
  }
}