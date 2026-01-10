import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Client } from '../../models/client';
import { NgIconComponent, provideIcons } from '@ng-icons/core';

import { 
  lucideMail, 
  lucidePhone, 
  lucideEdit, 
  lucideTrash2, 
  lucideMoreHorizontal 
} from '@ng-icons/lucide';
import { CommonModule } from '@angular/common';
import { PhoneMaskPipe } from '../../pipes/phone-mask.pipe';

@Component({
  selector: 'app-client-card',
  standalone: true,
  imports: [CommonModule, NgIconComponent, PhoneMaskPipe],
  
  viewProviders: [provideIcons({ 
    lucideMail, 
    lucidePhone, 
    lucideEdit, 
    lucideTrash2, 
    lucideMoreHorizontal 
  })],
  
  templateUrl: './client-card.component.html',
})
export class ClientCardComponent {
  @Input() client!: Client;

  @Output() delete = new EventEmitter<string>();
  @Output() edit = new EventEmitter<Client>();

  onDelete(event: Event) {
    event.stopPropagation(); 
    if (this.client && this.client.id) {
      this.delete.emit(this.client.id);
    }
  }

  onEdit(event: Event) {
    event.stopPropagation();
    this.edit.emit(this.client);
  }
}