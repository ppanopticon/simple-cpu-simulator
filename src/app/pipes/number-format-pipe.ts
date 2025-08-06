import {Pipe, PipeTransform} from '@angular/core';
import {DisplayFormat} from '../models/display-format';

@Pipe({
  name: 'format',
})
export class NumberFormatPipePipe implements PipeTransform {
  transform(value: number, format: DisplayFormat): string {
    switch (format) {
      case 'Hexadecimal':
        return '0x' + value.toString(16).toUpperCase().padStart(8, '0');
      case 'Binary':
        return '0b' + value.toString(2).padStart(32, '0');
      case 'Decimal':
      default:
        return value.toString();
    }
  }
}
