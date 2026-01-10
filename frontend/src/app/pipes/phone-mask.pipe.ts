import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'phoneMask',
  standalone: true
})
export class PhoneMaskPipe implements PipeTransform {

  transform(value: string | undefined | null): string {
    if (!value) return '';

    const cleanValue = value.replace(/\D/g, '');

    if (cleanValue.length === 11) {
      return `(${cleanValue.substring(0, 2)}) ${cleanValue.substring(2, 7)}-${cleanValue.substring(7)}`;
    }

    if (cleanValue.length === 10) {
      return `(${cleanValue.substring(0, 2)}) ${cleanValue.substring(2, 6)}-${cleanValue.substring(6)}`;
    }

    return value;
  }

}
