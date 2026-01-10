import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { NgIconComponent, provideIcons } from '@ng-icons/core';
import { 
  lucideLayoutDashboard, 
  lucideShoppingBag, 
  lucideUsers, 
  lucidePackage, 
  lucideDollarSign,
  lucideArrowRight 
} from '@ng-icons/lucide';

import { ClientService } from '../../services/client.service';
import { OrderService } from '../../services/order.service';
import { ProductService } from '../../services/product.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterModule, NgIconComponent],
  templateUrl: './home.component.html',
  viewProviders: [provideIcons({ 
    lucideLayoutDashboard, 
    lucideShoppingBag, 
    lucideUsers, 
    lucidePackage, 
    lucideDollarSign,
    lucideArrowRight 
  })]
})
export class HomeComponent implements OnInit {
  totalClients = 0;
  totalOrders = 0;
  totalProducts = 0;

  constructor(
    private clientService: ClientService,
    private orderService: OrderService,
    private productService: ProductService
  ) {}

  ngOnInit(): void {
    this.clientService.getClients({ limit: 1 }).subscribe({
      next: (res) => this.totalClients = res.total,
      error: () => this.totalClients = 0
    });

    this.orderService.getOrders({ limit: 1 }).subscribe({
      next: (res) => this.totalOrders = res.total,
      error: () => this.totalOrders = 0
    });

    this.productService.getProducts({ limit: 1 }).subscribe({
      next: (res) => this.totalProducts = res.total,
      error: () => this.totalProducts = 0
    });
  }
}