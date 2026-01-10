import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Order } from '../../models/order';
import { NgIconComponent, provideIcons } from '@ng-icons/core';
import { lucideTrash2, lucideCalendar, lucideBox } from '@ng-icons/lucide';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-order-card',
  standalone: true,
  imports: [CommonModule, NgIconComponent, RouterModule] ,
  viewProviders: [provideIcons({ lucideTrash2, lucideCalendar, lucideBox })],
  templateUrl: './order-card.component.html',
})
export class OrderCardComponent {
  @Input() order!: Order;
  @Output() delete = new EventEmitter<string>();

  onDelete(event: Event) {
    event.stopPropagation();
    this.delete.emit(this.order.id);
  }
}