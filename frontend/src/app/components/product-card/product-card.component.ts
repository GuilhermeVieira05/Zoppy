import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Product } from '../../models/product';
import { NgIconComponent, provideIcons } from '@ng-icons/core';
import { lucidePackage, lucideEdit, lucideTrash2, lucideBox } from '@ng-icons/lucide';

@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [CommonModule, NgIconComponent],
  viewProviders: [provideIcons({ lucidePackage, lucideEdit, lucideTrash2, lucideBox })],
  templateUrl: './product-card.component.html',
})
export class ProductCardComponent {
  @Input() product!: Product;
  @Output() edit = new EventEmitter<Product>();
  @Output() delete = new EventEmitter<string>();

  onEdit(event: Event) {
    event.stopPropagation();
    this.edit.emit(this.product);
  }

  onDelete(event: Event) {
    event.stopPropagation();
    this.delete.emit(this.product.id);
  }
}