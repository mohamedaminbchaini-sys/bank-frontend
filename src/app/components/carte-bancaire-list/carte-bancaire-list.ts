import { DatePipe, NgClass } from '@angular/common';
import { Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { CarteBancaire } from '../../model/carte-bancaire';
import { getApiMessage } from '../../service/api-error';
import { CarteBancaireService } from '../../service/carte-bancaire.service';

@Component({
  imports: [DatePipe, NgClass, RouterLink],
  selector: 'app-carte-bancaire-list',
  styleUrl: './carte-bancaire-list.css',
  templateUrl: './carte-bancaire-list.html',
})
export class CarteBancaireList implements OnInit, OnDestroy {
  private readonly service = inject(CarteBancaireService);
  private readonly destroy$ = new Subject<void>();

  readonly cartes = signal<CarteBancaire[]>([]);
  readonly loading = signal(true);
  readonly erreur = signal('');
  readonly succes = signal('');

  // ngOnInit charge les cartes depuis l’API.
  ngOnInit(): void {
    this.service.getAll().pipe(takeUntil(this.destroy$)).subscribe({
      next: (cartes) => {
        this.cartes.set(cartes);
        this.loading.set(false);
      },
      error: (error: { status?: number }) => {
        this.erreur.set(error.status === 404
          ? 'Aucune carte bancaire trouvée.'
          : error.status === 400
            ? getApiMessage(error) ?? 'La requête est invalide.'
            : 'Impossible de charger les cartes bancaires.');
        this.loading.set(false);
      },
    });
  }

  estExpiree(carte: CarteBancaire): boolean {
    const aujourdHui = new Date();
    const dateLocale = new Date(aujourdHui.getTime() - aujourdHui.getTimezoneOffset() * 60_000)
      .toISOString().slice(0, 10);
    return carte.expiration < dateLocale;
  }

  supprimer(id: number | undefined): void {
    if (id === undefined) return;
    this.erreur.set('');
    this.succes.set('');
    this.service.delete(id).pipe(takeUntil(this.destroy$)).subscribe({
      next: () => {
        this.cartes.update((cartes) => cartes.filter((carte) => carte.id !== id));
        this.succes.set('La carte bancaire a été supprimée.');
      },
      error: (error: { status?: number }) => {
        this.erreur.set(error.status === 404
          ? 'Carte bancaire introuvable.'
          : error.status === 400
            ? getApiMessage(error) ?? 'La suppression est invalide.'
            : 'Impossible de supprimer la carte. Elle reste dans la liste.');
      },
    });
  }

  // ngOnDestroy annule les abonnements lors du changement de page.
  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
