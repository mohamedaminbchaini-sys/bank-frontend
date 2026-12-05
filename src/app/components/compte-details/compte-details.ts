import { CurrencyPipe, DatePipe, NgStyle, UpperCasePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { Compte } from '../../model/compte';
import { Transaction } from '../../model/transaction';
import { StatutLabelPipe } from '../../pipes/statut-label.pipe';
import { getApiMessage } from '../../service/api-error';
import { CompteService } from '../../service/compte.service';

type OperationCompte = 'depot' | 'retrait' | 'virement';

@Component({
  imports: [CurrencyPipe, DatePipe, FormsModule, NgStyle, RouterLink, StatutLabelPipe, UpperCasePipe],
  selector: 'app-compte-details',
  styleUrl: './compte-details.css',
  templateUrl: './compte-details.html',
})
export class CompteDetails implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly compteService = inject(CompteService);
  private readonly destroy$ = new Subject<void>();

  readonly compte = signal<Compte | null>(null);
  readonly transactions = signal<Transaction[]>([]);
  readonly autresComptes = signal<Compte[]>([]);
  readonly loading = signal(true);
  readonly erreur = signal('');
  readonly erreurTransactions = signal('');
  readonly erreurOperation = signal('');
  readonly succesOperation = signal('');
  readonly savingOperation = signal(false);

  montantDepot = 0;
  montantRetrait = 0;
  montantVirement = 0;
  destinationCompte: Compte | null = null;
  private compteId?: number;

  readonly compareComptes = (a: Compte | null | undefined, b: Compte | null | undefined): boolean =>
    (a?.id ?? null) === (b?.id ?? null);

  // ngOnInit valide l’identifiant et charge le compte, ses transactions et les comptes de destination.
  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!Number.isInteger(id) || id <= 0) {
      this.erreur.set('Compte introuvable.');
      this.loading.set(false);
      return;
    }

    this.compteId = id;
    this.chargerCompte(id, true);
    this.chargerTransactions(id);
    this.compteService.getAll().pipe(takeUntil(this.destroy$)).subscribe({
      next: (comptes) => this.autresComptes.set(comptes.filter((compte) => compte.id !== id)),
      error: () => this.erreurOperation.set('Impossible de charger les comptes de destination.'),
    });
  }

  effectuerOperation(operation: OperationCompte): void {
    const id = this.compteId;
    if (id === undefined || this.savingOperation()) return;
    if (operation === 'virement' && this.destinationCompte?.id === undefined) {
      this.erreurOperation.set('Sélectionnez un compte destinataire.');
      return;
    }

    this.erreurOperation.set('');
    this.succesOperation.set('');
    this.savingOperation.set(true);
    const request = operation === 'depot'
      ? this.compteService.depot(id, this.montantDepot)
      : operation === 'retrait'
        ? this.compteService.retrait(id, this.montantRetrait)
        : this.compteService.virement(id, this.destinationCompte!.id!, this.montantVirement);

    request.pipe(takeUntil(this.destroy$)).subscribe({
      next: () => {
        this.savingOperation.set(false);
        this.succesOperation.set(operation === 'depot'
          ? 'Dépôt effectué avec succès.'
          : operation === 'retrait'
            ? 'Retrait effectué avec succès.'
            : 'Virement effectué avec succès.');
        this.chargerCompte(id, false);
        this.chargerTransactions(id);
      },
      error: (error: HttpErrorResponse) => {
        this.erreurOperation.set(error.status === 404
          ? 'Compte introuvable.'
          : error.status === 400
            ? getApiMessage(error) ?? 'Cette opération est invalide.'
            : 'Impossible d’effectuer l’opération.');
        this.savingOperation.set(false);
      },
    });
  }

  private chargerCompte(id: number, afficherChargement: boolean): void {
    if (afficherChargement) this.loading.set(true);
    this.compteService.getById(id).pipe(takeUntil(this.destroy$)).subscribe({
      next: (compte) => {
        this.compte.set(compte);
        this.loading.set(false);
      },
      error: (error: HttpErrorResponse) => {
        this.erreur.set(error.status === 404 ? 'Compte introuvable.' : 'Impossible de charger le compte.');
        this.loading.set(false);
      },
    });
  }

  private chargerTransactions(id: number): void {
    this.compteService.getTransactions(id).pipe(takeUntil(this.destroy$)).subscribe({
      next: (transactions) => {
        this.transactions.set(transactions);
        this.erreurTransactions.set('');
      },
      error: (error: HttpErrorResponse) => {
        this.erreurTransactions.set(error.status === 404
          ? 'Compte introuvable.'
          : 'Impossible de charger l’historique des opérations.');
      },
    });
  }

  // ngOnDestroy annule les requêtes en cours lorsque l’utilisateur quitte la fiche.
  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
