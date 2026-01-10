import { Component } from '@angular/core';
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
export class HomeComponent {}