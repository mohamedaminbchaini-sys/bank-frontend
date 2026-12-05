import { Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { Employe } from '../../model/employe';
import { getApiMessage } from '../../service/api-error';
import { EmployeService } from '../../service/employe.service';

@Component({
  imports: [RouterLink],
  selector: 'app-employe-list',
  styleUrl: './employe-list.css',
  templateUrl: './employe-list.html',
})
export class EmployeList implements OnInit, OnDestroy {
  private readonly service = inject(EmployeService);
  private readonly destroy$ = new Subject<void>();

  readonly employes = signal<Employe[]>([]);
  readonly loading = signal(true);
  readonly erreur = signal('');
  readonly succes = signal('');

  // ngOnInit récupère les employés depuis l’API REST.
  ngOnInit(): void {
    this.service.getAll().pipe(takeUntil(this.destroy$)).subscribe({
      next: (employes) => {
        this.employes.set(employes);
        this.loading.set(false);
      },
      error: (error: { status?: number }) => {
        this.erreur.set(error.status === 404
          ? 'Aucun employé trouvé.'
          : error.status === 400
            ? getApiMessage(error) ?? 'La requête est invalide.'
            : 'Impossible de charger les employés.');
        this.loading.set(false);
      },
    });
  }

  supprimer(id: number | undefined): void {
    if (id === undefined) return;
    this.erreur.set('');
    this.succes.set('');
    this.service.delete(id).pipe(takeUntil(this.destroy$)).subscribe({
      next: () => {
        this.employes.update((employes) => employes.filter((employe) => employe.id !== id));
        this.succes.set('L’employé a été supprimé.');
      },
      error: (error: { status?: number }) => {
        this.erreur.set(error.status === 404
          ? 'Employé introuvable.'
          : error.status === 400
            ? getApiMessage(error) ?? 'La suppression est invalide.'
            : 'Impossible de supprimer l’employé. Il reste dans la liste.');
      },
    });
  }

  // ngOnDestroy libère les abonnements lorsque la liste est détruite.
  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
