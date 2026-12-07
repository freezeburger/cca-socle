# Module `observable` — le patron Observateur (branche `full`)

Une implémentation volontairement minimale (une cinquantaine de lignes) pour comprendre ce
que font RxJS et les services Angular à base de `BehaviorSubject`.

| Ici | RxJS | Rôle |
|---|---|---|
| `Subject<T>` | `Subject<T>` | Diffuse chaque valeur aux abonnés du moment |
| `BehaviorSubject<T>` | `BehaviorSubject<T>` | Idem, et mémorise la dernière valeur (état) |
| `subscribe(fn)` → `Unsubscribe` | `subscribe(fn)` → `Subscription` | S'abonner ; la fonction renvoyée désabonne |
| `useObservable(subject)` | pipe `async` d'Angular | Afficher la valeur courante, se désabonner au démontage |
| — | `map`, `filter`, `switchMap`, `debounceTime`… | Opérateurs : absents ici, c'est tout l'apport de RxJS |

## Utilisation dans le socle

`features/notifications/store.ts` expose `notifications$`, un `BehaviorSubject<AppNotification[]>`.
Trois observateurs indépendants :

1. le **badge** du menu latéral (nombre de non lues) — `app/(app)/AppNavigation.tsx` ;
2. la **page** `/notifications` — `app/(app)/notifications/NotificationCenter.tsx` ;
3. un **journal** dans la console du navigateur, en développement — `features/notifications/store.ts`.

Émetteurs : succès d'enregistrement (`SavedToast`), échec (`ProductForm`), bouton de
démonstration de la page `/notifications`.

## Quand utiliser quoi ?

| Besoin | Outil |
|---|---|
| Données serveur (cache, rechargement, annulation) | TanStack Query |
| État partagé simple, propre au navigateur, alimenté par des événements | Un `BehaviorSubject` comme celui-ci, ou un store (Zustand…) |
| Flux complexes (combinaison, temporisation, annulation d'événements) | RxJS |

Limite assumée : l'historique est **en mémoire** (perdu au rechargement de la page), alors que
la maquette 05 le veut persistant. Étape suivante : une table `notification` côté API.
