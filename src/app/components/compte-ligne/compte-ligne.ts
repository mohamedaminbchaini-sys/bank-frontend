import { CurrencyPipe, NgClass, NgStyle, UpperCasePipe } from '@angular/common';
import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Compte } from '../../model/compte';
import { StatutLabelPipe } from '../../pipes/statut-label.pipe';

@Component({
  imports: [CurrencyPipe, NgClass, NgStyle, RouterLink, StatutLabelPipe, UpperCasePipe],
  selector: 'tr[app-compte-ligne]',
  styleUrl: './compte-ligne.css',
  templateUrl: './compte-ligne.html',
})
export class CompteLigne implements OnChanges {
  @Input({ required: true }) compte!: Compte;
  @Output() supprime = new EventEmitter<number>();

  ligneClasse = '';

  // ngOnChanges recalcule la classe quand la liste remplace ou actualise l’objet compte.
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['compte']) {
      this.ligneClasse = this.compte.statut === 'BLOQUE' ? 'row-blocked' : '';
    }
  }

  demanderSuppression(): void {
    if (this.compte.id !== undefined) {
      this.supprime.emit(this.compte.id);
    }
  }
}
