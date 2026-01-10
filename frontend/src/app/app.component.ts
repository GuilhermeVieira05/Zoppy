import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ToastComponent, ToastType } from './components/toast/toast.component';
import { ToastData, ToastService } from './services/toast.service';
import { NavbarComponent } from './components/navbar/navbar.component';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, ToastComponent, NavbarComponent, CommonModule],
  templateUrl: './app.component.html',
})
export class AppComponent {
  
  toastData$: Observable<ToastData | null>;

  constructor(private toastService: ToastService) {
    this.toastData$ = this.toastService.toastState$;
  }

  handleClose() {
    this.toastService.close(); 
  }
}