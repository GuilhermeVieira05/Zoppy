import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { BehaviorSubject, combineLatest, Observable, of } from 'rxjs';
import { catchError, debounceTime, distinctUntilChanged, map, startWith, switchMap, tap } from 'rxjs/operators';

import { OrderService } from '../../services/order.service';
import { ToastService } from '../../services/toast.service';
import { Order, CreateOrderInput } from '../../models/order';
import { PaginatedResponse } from '../../models/paginated-result';

import { OrderCardComponent } from '../../components/order-card/order-card.component';
import { CreateOrderModalComponent } from '../../components/create-order-modal/create-order-modal.component';
import { PaginationComponent } from '../../components/pagination/pagination.component';
import { ConfirmationModalComponent } from '../../components/confirmation-modal/confirmation-modal.component';

import { NgIconComponent, provideIcons } from '@ng-icons/core';
import { lucidePlus, lucideSearch, lucideShoppingCart } from '@ng-icons/lucide';

@Component({
  selector: 'app-order-list',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, NgIconComponent,
    OrderCardComponent, CreateOrderModalComponent, 
    PaginationComponent, ConfirmationModalComponent
  ],
  viewProviders: [provideIcons({ lucidePlus, lucideSearch, lucideShoppingCart })],
  templateUrl: './order-list.component.html',
})
export class OrderListComponent implements OnInit {
  
  orders$!: Observable<Order[]>;
  searchControl = new FormControl(''); 
  refresh$ = new BehaviorSubject<void>(undefined);

  currentPage$ = new BehaviorSubject<number>(1);
  itemsPerPage$ = new BehaviorSubject<number>(5);
  totalItems = 0;
  pageSizeOptions = [5, 10, 20, 50];
  skeletonItems = new Array(5);

  showCreateModal = false;
  showDeleteModal = false;
  orderToDeleteId: string | null = null;

  constructor(
    private orderService: OrderService,
    private toastService: ToastService
  ) {}

  ngOnInit(): void {
    this.searchControl.valueChanges.pipe(
      debounceTime(400), 
      distinctUntilChanged()
    ).subscribe(() => this.currentPage$.next(1));

    this.orders$ = combineLatest([
      this.searchControl.valueChanges.pipe(startWith('')),
      this.currentPage$,
      this.itemsPerPage$,
      this.refresh$
    ]).pipe(
      switchMap(([term, page, limit]) => {
        return this.orderService.getOrders({
          limit,
          offset: (page - 1) * limit
        }).pipe(
          tap((res: PaginatedResponse<Order>) => this.totalItems = res.total),
          map((res: PaginatedResponse<Order>) => res.data),
          catchError(err => {
            console.error(err);
            this.toastService.error('Erro ao carregar pedidos.');
            this.totalItems = 0;
            return of([]);
          })
        );
      })
    );
  }

  onPageChange(page: number) {
    this.currentPage$.next(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  onPageSizeChange(size: number) {
    this.itemsPerPage$.next(size);
    this.currentPage$.next(1);
  }

  handleCreateOrder(formData: any) {
    const payload: CreateOrderInput = {
      clientId: formData.clientId,
      items: formData.items.map((i: any) => ({
        productId: i.productId,
        quantity: Number(i.quantity)
      }))
    };

    this.orderService.createOrder(payload).subscribe({
      next: () => {
        this.showCreateModal = false;
        this.refresh$.next();
        this.toastService.success('Pedido criado com sucesso!');
      },
      error: (err) => {
        console.error(err);
        if (err.status === 400 && err.error?.message) {
           this.toastService.error(err.error.message);
        } else {
           this.toastService.error('Erro ao criar pedido.');
        }
      }
    });
  }

  handleDeleteRequest(id: string) {
    this.orderToDeleteId = id;
    this.showDeleteModal = true;
  }

  confirmDelete() {
    if (this.orderToDeleteId) {
      this.orderService.deleteOrder(this.orderToDeleteId).subscribe({
        next: () => {
          this.showDeleteModal = false;
          this.orderToDeleteId = null;
          this.refresh$.next();
          this.toastService.success('Pedido cancelado e estoque estornado.');
        },
        error: () => {
          this.toastService.error('Erro ao cancelar pedido.');
          this.showDeleteModal = false;
        }
      });
    }
  }
}