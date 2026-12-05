import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'statutLabel',
  standalone: true,
})
export class StatutLabelPipe implements PipeTransform {
  transform(value: string | null | undefined): string {
    switch (value) {
      case 'ACTIF':
        return 'Actif';
      case 'BLOQUE':
        return 'Bloqué';
      default:
        return 'Inconnu';
    }
  }
}
