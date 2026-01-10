import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Client } from '../../models/client'; 

export interface ClientFormData {
  name: string;
  email: string;
  phone: string;
  document: string;
}

@Component({
  selector: 'app-create-client-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './create-client-modal.component.html',
})
export class CreateClientModalComponent implements OnChanges {
  @Input() clientToEdit: Client | null = null;
  
  @Output() close = new EventEmitter<void>();
  @Output() save = new EventEmitter<ClientFormData>();

  clientForm: FormGroup;

  constructor(private fb: FormBuilder) {
    this.clientForm = this.fb.group({
      name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      document: ['', [Validators.required, Validators.minLength(11)]],
      phone: ['', Validators.required]
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['clientToEdit']) {
      if (this.clientToEdit) {
        this.clientForm.patchValue({
          name: this.clientToEdit.name,
          email: this.clientToEdit.email,
          document: this.clientToEdit.document,
          phone: this.clientToEdit.phone
        });
      } else {
        this.clientForm.reset();
      }
    }
  }

  onNumberInput(event: any, field: string): void {
    const input = event.target as HTMLInputElement;
    const sanitized = input.value.replace(/\D/g, '');
    this.clientForm.get(field)?.setValue(sanitized, { emitEvent: false });
  }

  onSubmit() {
    if (this.clientForm.valid) {
      this.save.emit(this.clientForm.value as ClientFormData);
    } else {
      this.clientForm.markAllAsTouched();
    }
  }
}