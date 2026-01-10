import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { NgIconComponent, provideIcons } from '@ng-icons/core';
import { 
  lucideZap, 
  lucideUsers, 
  lucidePackage, 
  lucideShoppingCart 
} from '@ng-icons/lucide';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, NgIconComponent, RouterLink, RouterLinkActive],
  viewProviders: [provideIcons({ 
    lucideZap, 
    lucideUsers, 
    lucidePackage, 
    lucideShoppingCart 
  })],
  templateUrl: './navbar.component.html',
})
export class NavbarComponent {}