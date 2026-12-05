import { Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { Client } from '../../model/client';
import { getApiMessage } from '../../service/api-error';
import { ClientService } from '../../service/client.service';

@Component({
  imports: [RouterLink],
  selector: 'app-client-list',
  styleUrl: './client-list.css',
  templateUrl: './client-list.html',
})
export class ClientListComponent implements OnInit, OnDestroy {
  private readonly clientService = inject(ClientService);
  private readonly destroy$ = new Subject<void>();

  readonly clients = signal<Client[]>([]);
  readonly loading = signal(true);
  readonly erreur = signal('');
  readonly succes = signal('');

  // ngOnInit charge les clients à l’ouverture de leur page.
  ngOnInit(): void {
    this.clientService.getAll().pipe(takeUntil(this.destroy$)).subscribe({
      next: (clients) => {
        this.clients.set(clients);
        this.loading.set(false);
      },
      error: (error: { status?: number }) => {
        this.erreur.set(error.status === 404
          ? 'Aucun client trouvé.'
          : error.status === 400
            ? getApiMessage(error) ?? 'La requête est invalide.'
            : 'Impossible de charger les clients.');
        this.loading.set(false);
      },
    });
  }

  supprimer(id: number | undefined): void {
    if (id === undefined) {
      return;
    }
    this.erreur.set('');
    this.succes.set('');
    this.clientService.delete(id).pipe(takeUntil(this.destroy$)).subscribe({
      next: () => {
        this.clients.update((clients) => clients.filter((client) => client.id !== id));
        this.succes.set('Le client a été supprimé.');
      },
      error: (error: { status?: number }) => {
        this.erreur.set(error.status === 404
          ? 'Ce client est introuvable ou a déjà été supprimé.'
          : error.status === 400
            ? getApiMessage(error) ?? 'La suppression est invalide.'
            : 'Impossible de supprimer le client. Il reste dans la liste.');
      },
    });
  }

  // ngOnDestroy annule les requêtes en cours lorsque l’on quitte la liste.
  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
