import { Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { Agence } from '../../model/agence';
import { getApiMessage } from '../../service/api-error';
import { AgenceService } from '../../service/agence.service';

@Component({
  imports: [RouterLink],
  selector: 'app-agence-list',
  styleUrl: './agence-list.css',
  templateUrl: './agence-list.html',
})
export class AgenceList implements OnInit, OnDestroy {
  private readonly service = inject(AgenceService);
  private readonly destroy$ = new Subject<void>();

  readonly agences = signal<Agence[]>([]);
  readonly loading = signal(true);
  readonly erreur = signal('');
  readonly succes = signal('');

  // ngOnInit charge les agences à l’ouverture de la page.
  ngOnInit(): void {
    this.service.getAll().pipe(takeUntil(this.destroy$)).subscribe({
      next: (agences) => {
        this.agences.set(agences);
        this.loading.set(false);
      },
      error: (error: { status?: number }) => {
        this.erreur.set(error.status === 404
          ? 'Aucune agence trouvée.'
          : error.status === 400
            ? getApiMessage(error) ?? 'La requête est invalide.'
            : 'Impossible de charger les agences.');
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
        this.agences.update((agences) => agences.filter((agence) => agence.id !== id));
        this.succes.set('L’agence a été supprimée.');
      },
      error: (error: { status?: number }) => {
        this.erreur.set(error.status === 404
          ? 'Agence introuvable.'
          : error.status === 400
            ? getApiMessage(error) ?? 'La suppression est invalide.'
            : 'Impossible de supprimer l’agence. Elle reste dans la liste.');
      },
    });
  }

  // ngOnDestroy annule les requêtes actives lorsque l’on quitte la page.
  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
