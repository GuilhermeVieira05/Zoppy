import { Component, EventEmitter, Input, OnInit, OnDestroy, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NgIconComponent, provideIcons } from '@ng-icons/core';
import { lucideCheckCircle, lucideAlertCircle, lucideX } from '@ng-icons/lucide';

export type ToastType = 'success' | 'error';

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [CommonModule, NgIconComponent],
  viewProviders: [provideIcons({ lucideCheckCircle, lucideAlertCircle, lucideX })],
  templateUrl: './toast.component.html',
})
export class ToastComponent implements OnInit, OnDestroy {
  @Input() message: string = '';
  @Input() type: ToastType = 'success';
  @Input() duration: number = 3000; 
  
  @Output() close = new EventEmitter<void>();

  private timeoutRef: any;
  
  progressWidth = '100%';

  ngOnInit() {
    setTimeout(() => {
      this.progressWidth = '0%';
    }, 10);

    this.timeoutRef = setTimeout(() => {
      this.close.emit();
    }, this.duration);
  }

  ngOnDestroy() {
    if (this.timeoutRef) {
      clearTimeout(this.timeoutRef);
    }
  }

  manualClose() {
    this.close.emit();
  }
}