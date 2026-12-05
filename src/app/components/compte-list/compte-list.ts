import { Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { Compte } from '../../model/compte';
import { getApiMessage } from '../../service/api-error';
import { CompteService } from '../../service/compte.service';
import { CompteLigne } from '../compte-ligne/compte-ligne';

@Component({
  imports: [FormsModule, RouterLink, CompteLigne],
  selector: 'app-compte-list',
  styleUrl: './compte-list.css',
  templateUrl: './compte-list.html',
})
export class CompteList implements OnInit, OnDestroy {
  private readonly destroy$ = new Subject<void>();
  private readonly compteService = inject(CompteService);

  readonly comptes = signal<Compte[]>([]);
  readonly loading = signal(true);
  readonly erreur = signal('');
  readonly succes = signal('');
  seuilSolde = '';
  readonly filtreActif = signal(false);

  // ngOnInit charge la liste seulement quand la page des comptes est affichée.
  ngOnInit(): void {
    this.chargerComptes();
  }

  chargerComptes(): void {
    this.loading.set(true);
    this.erreur.set('');
    this.filtreActif.set(false);
    this.seuilSolde = '';
    this.compteService.getAll().pipe(takeUntil(this.destroy$)).subscribe({
      next: (comptes) => {
        this.comptes.set(comptes);
        this.loading.set(false);
      },
      error: (error: { status?: number }) => {
        this.erreur.set(error.status === 404
          ? 'Aucun compte trouvé.'
          : error.status === 400
            ? getApiMessage(error) ?? 'La requête est invalide.'
            : 'Impossible de charger les comptes.');
        this.loading.set(false);
      },
    });
  }

  filtrerParSolde(): void {
    const montant = Number(this.seuilSolde);
    if (!this.seuilSolde || !Number.isFinite(montant) || montant < 0) return;
    this.loading.set(true);
    this.erreur.set('');
    this.compteService.getSoldeSuperieur(montant).pipe(takeUntil(this.destroy$)).subscribe({
      next: (comptes) => {
        this.comptes.set(comptes);
        this.loading.set(false);
        this.filtreActif.set(true);
      },
      error: (error: { status?: number }) => {
        this.erreur.set(error.status === 404
          ? 'Aucun compte trouvé.'
          : error.status === 400
            ? getApiMessage(error) ?? 'La requête est invalide.'
            : 'Impossible de filtrer les comptes.');
        this.loading.set(false);
      },
    });
  }

  supprimer(id: number): void {
    this.erreur.set('');
    this.succes.set('');
    this.compteService.delete(id).pipe(takeUntil(this.destroy$)).subscribe({
      next: () => {
        this.comptes.update((comptes) => comptes.filter((compte) => compte.id !== id));
        this.succes.set('Le compte a été supprimé.');
      },
      error: (error: { status?: number }) => {
        this.erreur.set(error.status === 404
          ? 'Ce compte est introuvable ou a déjà été supprimé.'
          : error.status === 400
            ? getApiMessage(error) ?? 'La suppression est invalide.'
            : 'Impossible de supprimer le compte. Il reste dans la liste.');
      },
    });
  }

  // ngOnDestroy annule les abonnements si l’utilisateur quitte la page pendant une requête.
  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
