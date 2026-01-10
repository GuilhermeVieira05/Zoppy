import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { BehaviorSubject, combineLatest, Observable, of } from 'rxjs';
import { catchError, debounceTime, distinctUntilChanged, map, startWith, switchMap, tap } from 'rxjs/operators';

// Components
import { ProductCardComponent } from '../../components/product-card/product-card.component';
import { CreateProductModalComponent } from '../../components/create-product-modal/create-product-modal.component';
import { ConfirmationModalComponent } from '../../components/confirmation-modal/confirmation-modal.component';
import { PaginationComponent } from '../../components/pagination/pagination.component';

// Services & Models
import { ProductService } from '../../services/product.service';
import { ToastService } from '../../services/toast.service';
import { Product } from '../../models/product';
import { PaginatedResponse } from '../../models/paginated-result';

// Icons
import { NgIconComponent, provideIcons } from '@ng-icons/core';
import { lucidePlus, lucideSearch, lucidePackageX } from '@ng-icons/lucide';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, NgIconComponent,
    ProductCardComponent, CreateProductModalComponent, 
    ConfirmationModalComponent, PaginationComponent
  ],
  viewProviders: [provideIcons({ lucidePlus, lucideSearch, lucidePackageX })],
  templateUrl: './product-list.component.html',
})
export class ProductListComponent implements OnInit {
  products$!: Observable<Product[]>;
  searchControl = new FormControl('');
  refresh$ = new BehaviorSubject<void>(undefined);
  
  // Paginação
  currentPage$ = new BehaviorSubject<number>(1);
  itemsPerPage$ = new BehaviorSubject<number>(5);
  totalItems = 0;
  pageSizeOptions = [5, 10, 20, 50];
  skeletonItems = new Array(5);

  // Modais
  showCreateModal = false;
  showDeleteModal = false;
  productToDeleteId: string | null = null;
  productToEdit: Product | null = null;

  constructor(
    private productService: ProductService,
    private toastService: ToastService
  ) {}

  ngOnInit(): void {
    this.searchControl.valueChanges.pipe(debounceTime(400), distinctUntilChanged())
      .subscribe(() => this.currentPage$.next(1));

    this.products$ = combineLatest([
      this.searchControl.valueChanges.pipe(startWith('')),
      this.currentPage$,
      this.itemsPerPage$,
      this.refresh$
    ]).pipe(
      switchMap(([term, page, limit]) => {
        return this.productService.getProducts({
          name: term || '',
          limit,
          offset: (page - 1) * limit
        }).pipe(
          tap((res: PaginatedResponse<Product>) => this.totalItems = res.total),
          map((res: PaginatedResponse<Product>) => res.data),
          catchError(err => {
            this.toastService.error('Erro ao carregar produtos');
            this.totalItems = 0;
            return of([]);
          })
        );
      })
    );
  }

  // Ações de Paginação
  onPageChange(page: number) { this.currentPage$.next(page); window.scrollTo({ top: 0, behavior: 'smooth' }); }
  onPageSizeChange(size: number) { this.itemsPerPage$.next(size); this.currentPage$.next(1); }

  // Ações de Modal (Create/Edit)
  openCreateModal() { this.productToEdit = null; this.showCreateModal = true; }
  
  handleEditRequest(product: Product) { this.productToEdit = product; this.showCreateModal = true; }
  
  handleSave(data: any) {
    if (this.productToEdit) {
      this.productService.updateProduct(this.productToEdit.id, data).subscribe({
        next: () => {
          this.showCreateModal = false;
          this.refresh$.next();
          this.toastService.success('Produto atualizado!');
        },
        error: () => this.toastService.error('Erro ao atualizar produto.')
      });
    } else {
      this.productService.createProduct(data).subscribe({
        next: () => {
          this.showCreateModal = false;
          this.refresh$.next();
          this.toastService.success('Produto criado!');
        },
        error: () => this.toastService.error('Erro ao criar produto.')
      });
    }
  }

  // Ações de Delete
  handleDeleteRequest(id: string) { this.productToDeleteId = id; this.showDeleteModal = true; }
  
  confirmDelete() {
    if (this.productToDeleteId) {
      this.productService.deleteProduct(this.productToDeleteId).subscribe({
        next: () => {
          this.showDeleteModal = false;
          this.refresh$.next();
          this.toastService.success('Produto excluído.');
        },
        error: () => this.toastService.error('Erro ao excluir produto.')
      });
    }
  }
}