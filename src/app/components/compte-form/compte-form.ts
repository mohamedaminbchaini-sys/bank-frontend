import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { Agence } from '../../model/agence';
import { Client } from '../../model/client';
import { Compte, CompteStatut, CompteType } from '../../model/compte';
import { AgenceService } from '../../service/agence.service';
import { getApiMessage } from '../../service/api-error';
import { ClientService } from '../../service/client.service';
import { CompteService } from '../../service/compte.service';

@Component({
  imports: [FormsModule, RouterLink],
  selector: 'app-compte-form',
  styleUrl: './compte-form.css',
  templateUrl: './compte-form.html',
})
export class CompteForm implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly compteService = inject(CompteService);
  private readonly clientService = inject(ClientService);
  private readonly agenceService = inject(AgenceService);
  private readonly destroy$ = new Subject<void>();

  readonly types: CompteType[] = ['COURANT', 'EPARGNE'];
  readonly statuts: CompteStatut[] = ['ACTIF', 'BLOQUE'];
  compte: Compte = {
    numero: '',
    solde: 0,
    type: 'COURANT',
    statut: 'ACTIF',
    client: null,
    agence: null,
  };
  readonly clients = signal<Client[]>([]);
  readonly agences = signal<Agence[]>([]);
  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly erreur = signal('');
  id?: number;

  get isEdit(): boolean {
    return this.id !== undefined;
  }

  readonly compareClients = (a: Client | null | undefined, b: Client | null | undefined): boolean =>
    (a?.id ?? null) === (b?.id ?? null);
  readonly compareAgences = (a: Agence | null | undefined, b: Agence | null | undefined): boolean =>
    (a?.id ?? null) === (b?.id ?? null);

  // ngOnInit lit le mode depuis l’URL, charge les références et récupère le compte en édition.
  ngOnInit(): void {
    const rawId = this.route.snapshot.paramMap.get('id');
    this.id = rawId ? Number(rawId) : undefined;
    this.loading.set(this.isEdit);

    this.clientService.getAll().pipe(takeUntil(this.destroy$)).subscribe({
      next: (clients) => this.clients.set(clients),
      error: () => this.erreur.set('Impossible de charger la liste des clients.'),
    });
    this.agenceService.getAll().pipe(takeUntil(this.destroy$)).subscribe({
      next: (agences) => this.agences.set(agences),
      error: () => this.erreur.set('Impossible de charger la liste des agences.'),
    });

    if (this.id !== undefined) {
      this.compteService.getById(this.id).pipe(takeUntil(this.destroy$)).subscribe({
        next: (compte) => {
          this.compte = compte;
          this.loading.set(false);
        },
        error: (error: HttpErrorResponse) => {
          this.erreur.set(error.status === 404
            ? 'Compte introuvable.'
            : 'Impossible de charger ce compte.');
          this.loading.set(false);
        },
      });
    }
  }

  enregistrer(): void {
    if (this.saving()) return;
    this.saving.set(true);
    this.erreur.set('');

    const request = this.id === undefined
      ? this.compteService.create(this.compte)
      : this.compteService.update(this.id, this.compte);

    request.pipe(takeUntil(this.destroy$)).subscribe({
      next: (compte) => {
        this.saving.set(false);
        void this.router.navigate(['/comptes', compte.id ?? this.id]);
      },
      error: (error: HttpErrorResponse) => {
        const backendMessage = getApiMessage(error);
        if (error.status === 400) {
          this.erreur.set(backendMessage ?? 'Les informations saisies ne sont pas valides.');
        } else if (error.status === 404) {
          this.erreur.set('Compte introuvable. Il a peut-être été supprimé.');
        } else {
          this.erreur.set('Une erreur est survenue. Veuillez réessayer.');
        }
        this.saving.set(false);
      },
    });
  }

  // ngOnDestroy termine les flux HTTP encore actifs quand on quitte le formulaire.
  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
