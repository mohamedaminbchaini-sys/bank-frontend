import { CurrencyPipe, UpperCasePipe } from '@angular/common';
import { Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { Pret } from '../../model/pret';
import { getApiMessage } from '../../service/api-error';
import { PretService } from '../../service/pret.service';

@Component({
  imports: [CurrencyPipe, RouterLink, UpperCasePipe],
  selector: 'app-pret-list',
  styleUrl: './pret-list.css',
  templateUrl: './pret-list.html',
})
export class PretList implements OnInit, OnDestroy {
  private readonly service = inject(PretService);
  private readonly destroy$ = new Subject<void>();

  readonly prets = signal<Pret[]>([]);
  readonly loading = signal(true);
  readonly erreur = signal('');
  readonly succes = signal('');

  // ngOnInit charge la liste des prêts.
  ngOnInit(): void {
    this.service.getAll().pipe(takeUntil(this.destroy$)).subscribe({
      next: (prets) => {
        this.prets.set(prets);
        this.loading.set(false);
      },
      error: (error: { status?: number }) => {
        this.erreur.set(error.status === 404
          ? 'Aucun prêt trouvé.'
          : error.status === 400
            ? getApiMessage(error) ?? 'La requête est invalide.'
            : 'Impossible de charger les prêts.');
        this.loading.set(false);
      },
    });
  }

  supprimer(id: number | undefined): void {
    if (id === undefined) return;
    this.erreur.set('');
    this.succes.set('');
    this.service.delete(id).pipe(takeUntil(this.destroy$)).subscribe({
      next: () => {
        this.prets.update((prets) => prets.filter((pret) => pret.id !== id));
        this.succes.set('Le prêt a été supprimé.');
      },
      error: (error: { status?: number }) => {
        this.erreur.set(error.status === 404
          ? 'Prêt introuvable.'
          : error.status === 400
            ? getApiMessage(error) ?? 'La suppression est invalide.'
            : 'Impossible de supprimer le prêt. Il reste dans la liste.');
      },
    });
  }

  // ngOnDestroy clôt les flux lorsque l’utilisateur quitte la liste.
  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
