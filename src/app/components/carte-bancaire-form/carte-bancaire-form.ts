import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { CarteBancaire } from '../../model/carte-bancaire';
import { Compte } from '../../model/compte';
import { CarteBancaireService } from '../../service/carte-bancaire.service';
import { CompteService } from '../../service/compte.service';
import { getApiMessage } from '../../service/api-error';

@Component({
  imports: [FormsModule, RouterLink],
  selector: 'app-carte-bancaire-form',
  styleUrl: './carte-bancaire-form.css',
  templateUrl: './carte-bancaire-form.html',
})
export class CarteBancaireForm implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly service = inject(CarteBancaireService);
  private readonly compteService = inject(CompteService);
  private readonly destroy$ = new Subject<void>();

  carte: CarteBancaire = { numero: '', expiration: '', statut: 'ACTIVE', compte: null };
  readonly comptes = signal<Compte[]>([]);
  readonly statuts = ['ACTIVE', 'BLOQUE'];
  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly erreur = signal('');
  readonly minExpiration = this.demain();
  id?: number;

  get isEdit(): boolean {
    return this.id !== undefined;
  }

  readonly compareComptes = (a: Compte | null | undefined, b: Compte | null | undefined): boolean =>
    (a?.id ?? null) === (b?.id ?? null);

  // ngOnInit charge les comptes du sélecteur et la carte à modifier le cas échéant.
  ngOnInit(): void {
    const rawId = this.route.snapshot.paramMap.get('id');
    this.id = rawId ? Number(rawId) : undefined;
    this.compteService.getAll().pipe(takeUntil(this.destroy$)).subscribe({
      next: (comptes) => this.comptes.set(comptes),
      error: () => this.erreur.set('Impossible de charger les comptes.'),
    });
    if (this.id === undefined) return;

    this.loading.set(true);
    this.service.getById(this.id).pipe(takeUntil(this.destroy$)).subscribe({
      next: (carte) => {
        this.carte = carte;
        this.loading.set(false);
      },
      error: (error: HttpErrorResponse) => {
        this.erreur.set(error.status === 404 ? 'Carte bancaire introuvable.' : 'Impossible de charger cette carte.');
        this.loading.set(false);
      },
    });
  }

  enregistrer(): void {
    if (this.saving()) return;
    this.erreur.set('');
    this.saving.set(true);
    const request = this.id === undefined ? this.service.create(this.carte) : this.service.update(this.id, this.carte);
    request.pipe(takeUntil(this.destroy$)).subscribe({
      next: () => {
        this.saving.set(false);
        void this.router.navigate(['/cartes']);
      },
      error: (error: HttpErrorResponse) => {
        this.erreur.set(error.status === 404
          ? 'Carte bancaire introuvable.'
          : error.status === 400
            ? getApiMessage(error) ?? 'Les informations de la carte sont invalides.'
            : 'Impossible d’enregistrer la carte bancaire.');
        this.saving.set(false);
      },
    });
  }

  private demain(): string {
    const date = new Date();
    date.setDate(date.getDate() + 1);
    return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 10);
  }

  // ngOnDestroy annule les requêtes actives lorsque le formulaire est quitté.
  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
