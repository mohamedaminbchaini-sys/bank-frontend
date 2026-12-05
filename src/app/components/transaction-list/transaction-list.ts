import { CurrencyPipe, DatePipe, UpperCasePipe } from '@angular/common';
import { Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import { Transaction } from '../../model/transaction';
import { getApiMessage } from '../../service/api-error';
import { TransactionService } from '../../service/transaction.service';

@Component({
  imports: [CurrencyPipe, DatePipe, UpperCasePipe],
  selector: 'app-transaction-list',
  styleUrl: './transaction-list.css',
  templateUrl: './transaction-list.html',
})
export class TransactionList implements OnInit, OnDestroy {
  private readonly service = inject(TransactionService);
  private readonly destroy$ = new Subject<void>();

  readonly transactions = signal<Transaction[]>([]);
  readonly loading = signal(true);
  readonly erreur = signal('');

  // ngOnInit charge les transactions en consultation uniquement.
  ngOnInit(): void {
    this.service.getAll().pipe(takeUntil(this.destroy$)).subscribe({
      next: (transactions) => {
        this.transactions.set(transactions);
        this.loading.set(false);
      },
      error: (error: { status?: number }) => {
        this.erreur.set(error.status === 404
          ? 'Aucune transaction trouvée.'
          : error.status === 400
            ? getApiMessage(error) ?? 'La requête est invalide.'
            : 'Impossible de charger les transactions.');
        this.loading.set(false);
      },
    });
  }

  // ngOnDestroy annule la lecture si l’utilisateur change de page.
  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
