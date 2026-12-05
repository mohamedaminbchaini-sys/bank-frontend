# Banque Horizon — Système de gestion bancaire

Application Angular standalone permettant de gérer les agences, les clients, les employés, les comptes, les transactions, les cartes bancaires et les prêts via l'API REST Spring Boot.

## Routes

| Route | Fonction |
|---|---|
| `/` | Redirection vers `/comptes` |
| `/comptes` | Liste des comptes et filtre par solde |
| `/comptes/nouveau` | Création d'un compte |
| `/comptes/:id` | Détails, transactions et opérations du compte |
| `/comptes/:id/modifier` | Modification d'un compte |
| `/agences`, `/agences/nouveau`, `/agences/:id/modifier` | Liste et gestion des agences |
| `/clients`, `/clients/nouveau`, `/clients/:id/modifier` | Liste et gestion des clients |
| `/employes`, `/employes/nouveau`, `/employes/:id/modifier` | Liste et gestion des employés |
| `/transactions` | Consultation des transactions |
| `/cartes`, `/cartes/nouveau`, `/cartes/:id/modifier` | Liste et gestion des cartes bancaires |
| `/prets`, `/prets/nouveau`, `/prets/:id/modifier` | Liste et gestion des prêts |
| Toute route inconnue | Redirection vers `/comptes` |

## API Spring Boot

L'URL de base est `http://localhost:8080/api`. Elle est définie une seule fois dans `src/app/service/api.ts`, dans la constante `API_BASE_URL`.

| Ressource | Endpoints utilisés |
|---|---|
| Agences | `GET/POST /agences`, `GET/PUT/DELETE /agences/{id}` |
| Clients | `GET/POST /clients`, `GET/PUT/DELETE /clients/{id}` |
| Employés | `GET/POST /employes`, `GET/PUT/DELETE /employes/{id}` |
| Comptes | `GET/POST /comptes`, `GET/PUT/DELETE /comptes/{id}`, `GET /comptes/solde-superieur?montant=`, `GET /comptes/{id}/transactions` |
| Opérations | `POST /comptes/{id}/depot?montant=`, `POST /comptes/{id}/retrait?montant=`, `POST /comptes/virement?source=&destination=&montant=` |
| Transactions | `GET /transactions`; affichage en lecture seule |
| Cartes bancaires | `GET/POST /cartes`, `GET/PUT/DELETE /cartes/{id}` |
| Prêts | `GET/POST /prets`, `GET/PUT/DELETE /prets/{id}`, `GET /prets/en-attente` |

Les services utilisent `HttpClient`. Les paramètres des opérations de compte sont envoyés avec `HttpParams`. Pour changer l'adresse du serveur, modifier `API_BASE_URL` dans `src/app/service/api.ts`. Le serveur doit autoriser CORS depuis `http://localhost:4200` et `http://127.0.0.1:4200`.

## Hooks, pipes et directives

- `ngOnInit` charge les listes, les entités liées aux formulaires et les données des pages de détails après l'initialisation des composants.
- `ngOnChanges` recalcule la présentation d'une ligne de compte lorsque son entrée `compte` est remplacée ou modifiée.
- `ngOnDestroy` termine les abonnements encore actifs lorsque le composant est détruit, afin d'éviter les mises à jour après navigation.
- Les états de données, de chargement et d'erreur sont des signals : les réponses asynchrones les mettent à jour avec `.set()` ou `.update()`, et les templates lisent leur valeur en les appelant.
- `statutLabel` affiche `Actif` pour `ACTIF`, `Bloqué` pour `BLOQUE` et `Inconnu` pour les autres valeurs.
- `currency` formate les montants en euros, `uppercase` met en majuscules les types de compte et `date` affiche les dates au format français `dd/MM/yyyy HH:mm`.
- `@if`, `@for` et `@empty` affichent les états conditionnels et les collections. `ngModel` relie les champs des formulaires Template-Driven; `[ngValue]` transmet l'objet complet d'une entité associée.
- `ngClass` distingue les comptes bloqués et les cartes expirées. `ngStyle` colore en rouge un solde négatif. `routerLink` et `routerLinkActive` gèrent la navigation principale.
- Une ligne n'est supprimée ou mise à jour qu'après la réussite de la requête. Les erreurs `400` affichent le message de validation du serveur, les `404` signalent une ressource introuvable et les autres erreurs affichent un message général en français.

## Démarrage et vérification

1. Démarrer la base de données et le backend Spring Boot sur le port `8080`.
2. À la racine du frontend, lancer `ng serve`.
3. Ouvrir `http://localhost:4200/comptes` et vérifier les comptes `ACC001` et `ACC002`.
4. Vérifier également `/agences`, `/clients`, `/employes`, `/transactions`, `/cartes` et `/prets`.
5. Vérifier la compilation avec `ng build` et les tests avec `ng test --watch=false`.
