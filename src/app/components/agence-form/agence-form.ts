import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { Agence } from '../../model/agence';
import { getApiMessage } from '../../service/api-error';
import { AgenceService } from '../../service/agence.service';

@Component({
  imports: [FormsModule, RouterLink],
  selector: 'app-agence-form',
  styleUrl: './agence-form.css',
  templateUrl: './agence-form.html',
})
export class AgenceForm implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly service = inject(AgenceService);
  private readonly destroy$ = new Subject<void>();

  agence: Agence = { nom: '', adresse: '', telephone: '' };
  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly erreur = signal('');
  id?: number;

  get isEdit(): boolean {
    return this.id !== undefined;
  }

  // ngOnInit lit l’identifiant de route et charge l’agence pour le mode édition.
  ngOnInit(): void {
    const rawId = this.route.snapshot.paramMap.get('id');
    this.id = rawId ? Number(rawId) : undefined;
    if (this.id === undefined) return;

    this.loading.set(true);
    this.service.getById(this.id).pipe(takeUntil(this.destroy$)).subscribe({
      next: (agence) => {
        this.agence = agence;
        this.loading.set(false);
      },
      error: (error: HttpErrorResponse) => {
        this.erreur.set(error.status === 404 ? 'Agence introuvable.' : 'Impossible de charger cette agence.');
        this.loading.set(false);
      },
    });
  }

  enregistrer(): void {
    if (this.saving()) return;
    this.erreur.set('');
    this.saving.set(true);
    const agence: Agence = { ...this.agence, telephone: this.agence.telephone?.trim() || null };
    const request = this.id === undefined ? this.service.create(agence) : this.service.update(this.id, agence);
    request.pipe(takeUntil(this.destroy$)).subscribe({
      next: () => {
        this.saving.set(false);
        void this.router.navigate(['/agences']);
      },
      error: (error: HttpErrorResponse) => {
        this.erreur.set(error.status === 404
          ? 'Agence introuvable.'
          : error.status === 400
            ? getApiMessage(error) ?? 'Les informations de l’agence sont invalides.'
            : 'Impossible d’enregistrer l’agence.');
        this.saving.set(false);
      },
    });
  }

  // ngOnDestroy interrompt les requêtes si le formulaire est quitté.
  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
