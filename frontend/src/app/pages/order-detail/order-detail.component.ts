import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';

import { OrderService } from '../../services/order.service';
import { ProductService } from '../../services/product.service';
import { ToastService } from '../../services/toast.service';

import { Order, OrderItem } from '../../models/order';
import { Product } from '../../models/product';

import { ConfirmationModalComponent } from '../../components/confirmation-modal/confirmation-modal.component';

@Component({
  selector: 'app-order-detail',
  standalone: true,
  imports: [
    CommonModule, 
    FormsModule, 
    RouterModule, 
    ConfirmationModalComponent 
  ],
  templateUrl: './order-detail.component.html',
})
export class OrderDetailComponent implements OnInit {
  order: Order | null = null;
  products: Product[] = []; 
  isLoading = false;

  selectedProductId: string = '';
  quantity: any = 1; 

  showModal = false;
  itemToDelete: OrderItem | null = null;

  constructor(
    private route: ActivatedRoute,
    private orderService: OrderService,
    private productService: ProductService,
    private toastService: ToastService,
    private router: Router
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.fetchOrder(id);
      this.fetchProducts();
    }
  }

  fetchOrder(id: string) {
    this.isLoading = true;
    this.orderService.getOrderById(id).subscribe({
      next: (data) => {
        this.order = data;
        this.isLoading = false;
      },
      error: () => {
        this.toastService.error('Erro ao carregar pedido.');
        this.isLoading = false;
        this.router.navigate(['/orders']); 
      }
    });
  }

  fetchProducts() {
    this.productService.getProducts({ limit: 100 }).subscribe({
      next: (res) => this.products = res.data
    });
  }

  onQuantityInput(event: any) {
    const input = event.target as HTMLInputElement;
    const value = input.value.replace(/\D/g, '');
    
    this.quantity = value ? Number(value) : '';
    input.value = value;
  }

  addItem() {
    if (!this.order || !this.selectedProductId) return;
    
    const qty = Number(this.quantity);
    if (isNaN(qty) || qty <= 0) {
      this.toastService.error('A quantidade deve ser pelo menos 1.');
      return;
    }

    this.isLoading = true;
    this.orderService.addItem(this.order.id, {
      productId: this.selectedProductId,
      quantity: qty
    }).subscribe({
      next: (updatedOrder) => {
        this.order = updatedOrder; 
        this.toastService.success('Item adicionado!');
        this.resetForm();
        this.isLoading = false;
      },
      error: () => {
        this.toastService.error('Erro ao adicionar item.');
        this.isLoading = false;
      }
    });
  }

  openDeleteModal(item: OrderItem) {
    this.itemToDelete = item;
    this.showModal = true;
  }

  cancelDelete() {
    this.showModal = false;
    this.itemToDelete = null;
  }

  confirmDelete() {
    if (!this.order || !this.itemToDelete) return;
    this.showModal = false; 
    this.isLoading = true;

    this.orderService.removeItem(this.order.id, this.itemToDelete.id!).subscribe({
      next: (updatedOrder) => {
        this.order = updatedOrder;
        this.toastService.success('Item removido.');
        this.isLoading = false;
        this.itemToDelete = null;
      },
      error: () => {
        this.toastService.error('Erro ao remover item.');
        this.isLoading = false;
      }
    });
  }

  resetForm() {
    this.selectedProductId = '';
    this.quantity = 1;
  }
}