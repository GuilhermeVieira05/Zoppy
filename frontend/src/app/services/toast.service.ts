import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';
import { ToastType } from '../components/toast/toast.component'; 

export interface ToastData {
  message: string;
  type: ToastType;
  duration?: number;
}

@Injectable({
  providedIn: 'root'
})
export class ToastService {
  private toastSubject = new Subject<ToastData | null>();
  
  toastState$ = this.toastSubject.asObservable();

  show(message: string, type: ToastType = 'success', duration: number = 3000) {
    this.toastSubject.next({ message, type, duration });
  }

  success(message: string, duration?: number) {
    this.show(message, 'success', duration);
  }

  error(message: string, duration?: number) {
    this.show(message, 'error', duration);
  }

  close() {
    this.toastSubject.next(null);
  }
}