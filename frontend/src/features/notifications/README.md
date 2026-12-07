# Fonctionnalité « Notifications » (branche `full`, maquette 05)

Historique des événements de l'application (enregistrements réussis ou en échec), avec un
badge « non lues » dans le menu latéral. Construit sur le module [`observable`](../observable/README.md).

| Fichier | Rôle |
|---|---|
| `model.ts` | Type `AppNotification` (niveau, titre, message, lien d'action, dates de création et de lecture), libellés des niveaux |
| `store.ts` | `notifications$` (un `BehaviorSubject`) et les opérations : `notify`, `setRead`, `markAllRead`, `remove` (renvoie la fonction d'annulation), `unreadCount` |
| `app/(app)/AppNavigation.tsx` | Observateur 1 : badge du menu |
| `app/(app)/notifications/NotificationCenter.tsx` | Observateur 2 : la page (filtres dans l'URL, groupes par jour, lu / non lu, suppression annulable 5 s, « Charger plus ») |

## Émettre une notification

```ts
import { notify } from "@/features/notifications/store";

notify({
  level: "success", // "info" | "success" | "warning" | "error"
  title: "Produit enregistré",
  message: "« Mascara » a été enregistré.",
  action: { label: "Voir le produit", href: "/products/42" }, // facultatif
});
```

L'émetteur ne connaît ni le badge ni la page : c'est tout l'intérêt du patron Observateur.

## Accessibilité

- Le niveau est toujours **écrit** (`AppStatusChip`), jamais signalé par la seule couleur.
- Le compteur « N non lues sur M » est dans une zone `aria-live` : il est annoncé quand il change.
- La suppression n'est pas définitive pendant 5 secondes (toast « Annuler »).

## Limites

- Historique **en mémoire** : perdu au rechargement de la page ou dans un autre onglet. La
  maquette le veut persistant ; il faudrait une table côté API et des appels via le BFF.
- Les notifications sont propres au navigateur : rien n'est partagé entre utilisateurs.
