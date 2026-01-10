import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormArray, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgIconComponent, provideIcons } from '@ng-icons/core';
import { lucidePlus, lucideTrash2, lucideX } from '@ng-icons/lucide';

import { ClientService } from '../../services/client.service';
import { ProductService } from '../../services/product.service';
import { Client } from '../../models/client';
import { Product } from '../../models/product';

@Component({
  selector: 'app-create-order-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, NgIconComponent],
  viewProviders: [provideIcons({ lucidePlus, lucideTrash2, lucideX })],
  templateUrl: './create-order-modal.component.html',
})
export class CreateOrderModalComponent implements OnInit {
  @Output() close = new EventEmitter<void>();
  @Output() save = new EventEmitter<any>();

  orderForm: FormGroup;
  clients: Client[] = [];
  products: Product[] = [];
  totalEstimate = 0;

  constructor(
    private fb: FormBuilder,
    private clientService: ClientService,
    private productService: ProductService
  ) {
    this.orderForm = this.fb.group({
      clientId: ['', Validators.required],
      items: this.fb.array([])
    });
  }

  ngOnInit(): void {
    this.clientService.getClients({ limit: 100 }).subscribe(res => this.clients = res.data);
    this.productService.getProducts({ limit: 100 }).subscribe(res => this.products = res.data);

    this.addItem();

    this.orderForm.valueChanges.subscribe(() => this.calculateTotal());
  }

  get items(): FormArray {
    return this.orderForm.get('items') as FormArray;
  }

  addItem() {
    const itemGroup = this.fb.group({
      productId: ['', Validators.required],
      quantity: [1, [Validators.required, Validators.min(1)]]
    });
    this.items.push(itemGroup);
  }

  removeItem(index: number) {
    this.items.removeAt(index);
  }

  validateQuantity(event: any, index: number): void {
    const input = event.target as HTMLInputElement;
    let value = input.value.replace(/\D/g, '');
    
    if (value === '0') value = '1';

    this.items.at(index).get('quantity')?.setValue(value ? Number(value) : '', { emitEvent: true });
  }

  calculateTotal() {
    let total = 0;
    const formItems = this.items.value;
    formItems.forEach((item: any) => {
      if (item.productId && item.quantity) {
        const product = this.products.find(p => p.id === item.productId);
        if (product) {
          total += product.price * item.quantity;
        }
      }
    });
    this.totalEstimate = total;
  }

  onSubmit() {
    if (this.orderForm.valid && this.items.length > 0) {
      this.save.emit(this.orderForm.value);
    } else {
      this.orderForm.markAllAsTouched();
    }
  }
}