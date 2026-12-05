import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { Client } from '../../model/client';
import { getApiMessage } from '../../service/api-error';
import { ClientService } from '../../service/client.service';

@Component({
  imports: [FormsModule, RouterLink],
  selector: 'app-client-form',
  styleUrl: './client-form.css',
  templateUrl: './client-form.html',
})
export class ClientForm implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly clientService = inject(ClientService);
  private readonly destroy$ = new Subject<void>();

  client: Client = { nom: '', prenom: '', email: '' };
  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly erreur = signal('');
  id?: number;

  get isEdit(): boolean {
    return this.id !== undefined;
  }

  // ngOnInit détermine si le formulaire crée un client ou charge un client existant.
  ngOnInit(): void {
    const rawId = this.route.snapshot.paramMap.get('id');
    this.id = rawId ? Number(rawId) : undefined;
    if (this.id === undefined) {
      return;
    }

    this.loading.set(true);
    this.clientService.getById(this.id).pipe(takeUntil(this.destroy$)).subscribe({
      next: (client) => {
        this.client = client;
        this.loading.set(false);
      },
      error: (error: HttpErrorResponse) => {
        this.erreur.set(error.status === 404 ? 'Client introuvable.' : 'Impossible de charger ce client.');
        this.loading.set(false);
      },
    });
  }

  enregistrer(): void {
    if (this.saving()) return;
    this.saving.set(true);
    this.erreur.set('');
    const request = this.id === undefined
      ? this.clientService.create(this.client)
      : this.clientService.update(this.id, this.client);

    request.pipe(takeUntil(this.destroy$)).subscribe({
      next: (client) => {
        this.saving.set(false);
        void this.router.navigate(['/clients']);
      },
      error: (error: HttpErrorResponse) => {
        const backendMessage = getApiMessage(error);
        if (error.status === 400) {
          this.erreur.set(backendMessage ?? 'Les informations saisies ne sont pas valides.');
        } else if (error.status === 404) {
          this.erreur.set('Client introuvable. Il a peut-être été supprimé.');
        } else {
          this.erreur.set('Une erreur est survenue. Veuillez réessayer.');
        }
        this.saving.set(false);
      },
    });
  }

  // ngOnDestroy annule l’abonnement HTTP si le formulaire est fermé.
  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
