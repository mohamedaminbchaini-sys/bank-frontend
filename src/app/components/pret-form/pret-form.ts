import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { Client } from '../../model/client';
import { Employe } from '../../model/employe';
import { Pret } from '../../model/pret';
import { ClientService } from '../../service/client.service';
import { EmployeService } from '../../service/employe.service';
import { getApiMessage } from '../../service/api-error';
import { PretService } from '../../service/pret.service';

@Component({
  imports: [FormsModule, RouterLink],
  selector: 'app-pret-form',
  styleUrl: './pret-form.css',
  templateUrl: './pret-form.html',
})
export class PretForm implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly service = inject(PretService);
  private readonly clientService = inject(ClientService);
  private readonly employeService = inject(EmployeService);
  private readonly destroy$ = new Subject<void>();

  pret: Pret = { montant: 1, duree: 1, taux: 0, statut: 'EN_ATTENTE', client: null, employe: null };
  readonly clients = signal<Client[]>([]);
  readonly employes = signal<Employe[]>([]);
  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly erreur = signal('');
  id?: number;

  get isEdit(): boolean {
    return this.id !== undefined;
  }

  readonly compareClients = (a: Client | null | undefined, b: Client | null | undefined): boolean =>
    (a?.id ?? null) === (b?.id ?? null);
  readonly compareEmployes = (a: Employe | null | undefined, b: Employe | null | undefined): boolean =>
    (a?.id ?? null) === (b?.id ?? null);

  // ngOnInit charge les clients et employés sélectionnables et le prêt en édition.
  ngOnInit(): void {
    const rawId = this.route.snapshot.paramMap.get('id');
    this.id = rawId ? Number(rawId) : undefined;
    this.clientService.getAll().pipe(takeUntil(this.destroy$)).subscribe({
      next: (clients) => this.clients.set(clients),
      error: () => this.erreur.set('Impossible de charger les clients.'),
    });
    this.employeService.getAll().pipe(takeUntil(this.destroy$)).subscribe({
      next: (employes) => this.employes.set(employes),
      error: () => this.erreur.set('Impossible de charger les employés.'),
    });
    if (this.id === undefined) return;

    this.loading.set(true);
    this.service.getById(this.id).pipe(takeUntil(this.destroy$)).subscribe({
      next: (pret) => {
        this.pret = pret;
        this.loading.set(false);
      },
      error: (error: HttpErrorResponse) => {
        this.erreur.set(error.status === 404 ? 'Prêt introuvable.' : 'Impossible de charger ce prêt.');
        this.loading.set(false);
      },
    });
  }

  enregistrer(): void {
    if (this.saving()) return;
    this.erreur.set('');
    this.saving.set(true);
    const request = this.id === undefined ? this.service.create(this.pret) : this.service.update(this.id, this.pret);
    request.pipe(takeUntil(this.destroy$)).subscribe({
      next: () => {
        this.saving.set(false);
        void this.router.navigate(['/prets']);
      },
      error: (error: HttpErrorResponse) => {
        this.erreur.set(error.status === 404
          ? 'Prêt introuvable.'
          : error.status === 400
            ? getApiMessage(error) ?? 'Les informations du prêt sont invalides.'
            : 'Impossible d’enregistrer le prêt.');
        this.saving.set(false);
      },
    });
  }

  // ngOnDestroy interrompt les abonnements actifs à la fermeture du formulaire.
  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
