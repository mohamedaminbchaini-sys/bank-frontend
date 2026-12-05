import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { Agence } from '../../model/agence';
import { Employe } from '../../model/employe';
import { AgenceService } from '../../service/agence.service';
import { getApiMessage } from '../../service/api-error';
import { EmployeService } from '../../service/employe.service';

@Component({
  imports: [FormsModule, RouterLink],
  selector: 'app-employe-form',
  styleUrl: './employe-form.css',
  templateUrl: './employe-form.html',
})
export class EmployeForm implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly service = inject(EmployeService);
  private readonly agenceService = inject(AgenceService);
  private readonly destroy$ = new Subject<void>();

  employe: Employe = { nom: '', email: '', poste: '', agence: null };
  readonly agences = signal<Agence[]>([]);
  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly erreur = signal('');
  id?: number;

  get isEdit(): boolean {
    return this.id !== undefined;
  }

  readonly compareAgences = (a: Agence | null | undefined, b: Agence | null | undefined): boolean =>
    (a?.id ?? null) === (b?.id ?? null);

  // ngOnInit charge les agences du sélecteur et l’employé éventuel à modifier.
  ngOnInit(): void {
    const rawId = this.route.snapshot.paramMap.get('id');
    this.id = rawId ? Number(rawId) : undefined;
    this.agenceService.getAll().pipe(takeUntil(this.destroy$)).subscribe({
      next: (agences) => this.agences.set(agences),
      error: () => this.erreur.set('Impossible de charger les agences.'),
    });
    if (this.id === undefined) return;

    this.loading.set(true);
    this.service.getById(this.id).pipe(takeUntil(this.destroy$)).subscribe({
      next: (employe) => {
        this.employe = employe;
        this.loading.set(false);
      },
      error: (error: HttpErrorResponse) => {
        this.erreur.set(error.status === 404 ? 'Employé introuvable.' : 'Impossible de charger cet employé.');
        this.loading.set(false);
      },
    });
  }

  enregistrer(): void {
    if (this.saving()) return;
    this.erreur.set('');
    this.saving.set(true);
    const request = this.id === undefined ? this.service.create(this.employe) : this.service.update(this.id, this.employe);
    request.pipe(takeUntil(this.destroy$)).subscribe({
      next: () => {
        this.saving.set(false);
        void this.router.navigate(['/employes']);
      },
      error: (error: HttpErrorResponse) => {
        this.erreur.set(error.status === 404
          ? 'Employé introuvable.'
          : error.status === 400
            ? getApiMessage(error) ?? 'Les informations de l’employé sont invalides.'
            : 'Impossible d’enregistrer l’employé.');
        this.saving.set(false);
      },
    });
  }

  // ngOnDestroy arrête les appels actifs si l’utilisateur quitte la page.
  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
