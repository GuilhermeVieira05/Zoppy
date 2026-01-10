import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';

// Services
import { OrderService } from '../../services/order.service';
import { ProductService } from '../../services/product.service';
import { ToastService } from '../../services/toast.service';

// Models
import { Order, OrderItem } from '../../models/order'; // Importe o OrderItem para tipagem
import { Product } from '../../models/product';

// Components
import { ConfirmationModalComponent } from '../../components/confirmation-modal/confirmation-modal.component'; // Ajuste o caminho se necessário

@Component({
  selector: 'app-order-detail',
  standalone: true,
  imports: [
    CommonModule, 
    FormsModule, 
    RouterModule, 
    ConfirmationModalComponent // <--- Importante!
  ],
  templateUrl: './order-detail.component.html',
})
export class OrderDetailComponent implements OnInit {
  order: Order | null = null;
  products: Product[] = []; 
  isLoading = false;

  // Form de adicionar
  selectedProductId: string = '';
  quantity: number = 1;

  // Controle do Modal
  showModal = false;
  itemToDelete: OrderItem | null = null; // Guarda o item que será excluido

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
      error: (err) => {
        console.error(err);
        this.toastService.error('Erro ao carregar pedido.');
        this.isLoading = false;
        this.router.navigate(['/orders']); 
      }
    });
  }

  fetchProducts() {
    this.productService.getProducts({ limit: 100 }).subscribe({
      next: (res) => {
        this.products = res.data;
      }
    });
  }

  addItem() {
    if (!this.order || !this.selectedProductId) return;

    this.isLoading = true;
    const payload = {
      productId: this.selectedProductId,
      quantity: this.quantity
    };

    this.orderService.addItem(this.order.id, payload).subscribe({
      next: (updatedOrder) => {
        this.order = updatedOrder; 
        this.toastService.success('Item adicionado com sucesso!');
        this.resetForm();
        this.isLoading = false;
      },
      error: (err) => {
        console.error(err);
        this.toastService.error('Erro ao adicionar item.');
        this.isLoading = false;
      }
    });
  }

  // --- LÓGICA DO MODAL ---

  // 1. Abre o modal e guarda o item
  openDeleteModal(item: OrderItem) {
    this.itemToDelete = item;
    this.showModal = true;
  }

  // 2. Fecha o modal sem fazer nada
  cancelDelete() {
    this.showModal = false;
    this.itemToDelete = null;
  }

  // 3. Executa a exclusão de fato
  confirmDelete() {
    if (!this.order || !this.itemToDelete) return;

    // Fecha o modal imediatamente para mostrar loading na tela principal
    this.showModal = false; 
    this.isLoading = true;

    // IMPORTANTE: Aqui assume-se que 'itemToDelete.id' é o ID do OrderItem.
    // Se seu backend espera o ID do Produto, troque para this.itemToDelete.product.id
    this.orderService.removeItem(this.order.id, this.itemToDelete.id!).subscribe({
      next: (updatedOrder) => {
        this.order = updatedOrder;
        this.toastService.success('Item removido.');
        this.isLoading = false;
        this.itemToDelete = null;
      },
      error: (err) => {
        console.error(err);
        this.toastService.error('Erro ao remover item.');
        this.isLoading = false;
        this.itemToDelete = null; // Reseta mesmo com erro
      }
    });
  }

  resetForm() {
    this.selectedProductId = '';
    this.quantity = 1;
  }
}