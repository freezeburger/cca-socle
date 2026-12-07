# 06 — Le patron Observateur (Observable)

Branche : `full`. Code : [`frontend/src/features/observable/`](../../frontend/src/features/observable/README.md), [`frontend/src/features/notifications/`](../../frontend/src/features/notifications/README.md).

## Objectifs

- Expliquer le patron Observateur : un **sujet**, des **observateurs**, un **abonnement**.
- Relier une source de données externe à React avec `useSyncExternalStore`.
- Situer cette implémentation par rapport à RxJS et aux services Angular.

## 1. Le problème

Quand un produit est enregistré, trois éléments doivent réagir : le badge du menu, la page
`/notifications` et (en développement) un journal console. L'émetteur (`SavedToast`) ne doit
connaître aucun d'eux.

```mermaid
flowchart LR
  E1[SavedToast] -- notify --> S((notifications$<br/>BehaviorSubject))
  E2[ProductForm] -- notify --> S
  E3[Bouton de test] -- notify --> S
  S --> O1[Badge du menu]
  S --> O2[Page /notifications]
  S --> O3[Journal console]
```

## 2. L'implémentation (une cinquantaine de lignes)

```ts
class Subject<T> {
  private observers = new Set<(value: T) => void>();
  subscribe(observer: (value: T) => void): () => void {
    this.observers.add(observer);
    return () => this.observers.delete(observer); // se désabonner
  }
  next(value: T) { this.observers.forEach((o) => o(value)); }
}

class BehaviorSubject<T> extends Subject<T> {
  // mémorise la dernière valeur, et la donne tout de suite à chaque nouvel abonné
}
```

Les notifications sont **immuables** : chaque opération (`notify`, `setRead`, `remove`)
émet un **nouveau** tableau. React détecte le changement par simple comparaison de référence.

## 3. Brancher React : `useSyncExternalStore`

```ts
export function useObservable<T>(subject: BehaviorSubject<T>, serverValue: T): T {
  return useSyncExternalStore(
    (onChange) => subject.subscribe(() => onChange()), // abonnement + désabonnement au démontage
    () => subject.getValue(),                  // valeur courante
    () => serverValue,                         // valeur pendant le rendu serveur
  );
}
```

C'est l'outil prévu par React pour les sources externes : pas d'état dupliqué, pas d'effet
à écrire, pas de risque d'oublier le désabonnement.

## 4. Et RxJS ?

| Ce socle | RxJS / Angular |
|---|---|
| `Subject`, `BehaviorSubject` | identiques dans le principe |
| `subscribe` → fonction de désabonnement | `subscribe` → `Subscription.unsubscribe()` |
| `useObservable` | pipe `async` |
| — | opérateurs `map`, `filter`, `debounceTime`, `switchMap`… |

RxJS devient utile quand les **flux** se combinent (temporisation, annulation, fusion
d'événements). Pour un simple état partagé, un sujet minimal ou un store suffisent.

## Points de vigilance

- Un abonnement non résilié est une fuite mémoire : toujours garder et appeler la fonction de désabonnement (ici, React le fait).
- Ne pas muter la valeur émise : émettre une copie.
- Limite assumée : l'historique est **en mémoire**, perdu au rechargement. La maquette 05 le veut persistant : il faudrait une table côté API.
