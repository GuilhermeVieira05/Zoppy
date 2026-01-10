import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Product } from '../../models/product';

@Component({
  selector: 'app-create-product-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './create-product-modal.component.html',
})
export class CreateProductModalComponent implements OnChanges {
  @Input() productToEdit: Product | null = null;
  @Output() close = new EventEmitter<void>();
  @Output() save = new EventEmitter<any>();

  productForm: FormGroup;

  constructor(private fb: FormBuilder) {
    this.productForm = this.fb.group({
      name: ['', Validators.required],
      price: [0, [Validators.required, Validators.min(0.01)]],
      stock: [0, [Validators.required, Validators.min(0)]],
      description: ['']
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['productToEdit']) {
      if (this.productToEdit) {
        this.productForm.patchValue(this.productToEdit);
      } else {
        this.productForm.reset({ price: 0, stock: 0 });
      }
    }
  }

  /**
   * Impede a digitação de sinais de negativo e letras
   * @param isDecimal Permite ponto ou vírgula se for preço
   */
  validateInput(event: any, field: string, isDecimal: boolean = false): void {
    const input = event.target as HTMLInputElement;
    let value = input.value;

    if (isDecimal) {
      // Para preço: permite apenas números e um ponto decimal
      value = value.replace(/[^0-9.]/g, '');
      const parts = value.split('.');
      if (parts.length > 2) value = parts[0] + '.' + parts.slice(1).join('');
    } else {
      // Para estoque: apenas números inteiros
      value = value.replace(/\D/g, '');
    }

    this.productForm.get(field)?.setValue(value, { emitEvent: false });
  }

  onSubmit() {
    if (this.productForm.valid) {
      const formValue = this.productForm.value;
      formValue.price = Number(formValue.price);
      formValue.stock = Number(formValue.stock);
      
      this.save.emit(formValue);
    } else {
      this.productForm.markAllAsTouched();
    }
  }
}