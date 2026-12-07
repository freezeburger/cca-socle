/**
 * Patron Observateur, en version minimale (branche full).
 *
 * Un « sujet » (Subject) diffuse des valeurs ; des « observateurs » s'y abonnent et sont
 * prévenus à chaque nouvelle valeur. Le sujet ne connaît pas ses observateurs : le badge du
 * menu, la page /notifications et le journal de la console écoutent la même source sans se
 * connaître entre eux.
 *
 * Même vocabulaire que RxJS (`subscribe`, `next`, `Subject`, `BehaviorSubject`), qu'utilise
 * Angular : voir le README de ce dossier pour la comparaison.
 */

/** Fonction appelée à chaque nouvelle valeur. */
export type Observer<T> = (value: T) => void;

/** Fonction à appeler pour se désabonner (équivalent de `subscription.unsubscribe()`). */
export type Unsubscribe = () => void;

/** Diffuse chaque valeur à tous les abonnés du moment. Ne mémorise rien. */
export class Subject<T> {
  private readonly observers = new Set<Observer<T>>();

  subscribe(observer: Observer<T>): Unsubscribe {
    this.observers.add(observer);
    return () => {
      this.observers.delete(observer);
    };
  }

  next(value: T): void {
    // Copie : un observateur peut se désabonner pendant la diffusion sans perturber la boucle.
    for (const observer of [...this.observers]) observer(value);
  }

  /** Nombre d'abonnés (utile en démonstration et en test). */
  get observerCount(): number {
    return this.observers.size;
  }
}

/**
 * Sujet qui MÉMORISE sa dernière valeur : un nouvel abonné la reçoit immédiatement, puis les
 * suivantes. C'est la forme adaptée à un état (la liste des notifications) plutôt qu'à des
 * événements ponctuels.
 */
export class BehaviorSubject<T> extends Subject<T> {
  constructor(private current: T) {
    super();
  }

  getValue(): T {
    return this.current;
  }

  override subscribe(observer: Observer<T>): Unsubscribe {
    const unsubscribe = super.subscribe(observer);
    observer(this.current);
    return unsubscribe;
  }

  override next(value: T): void {
    this.current = value;
    super.next(value);
  }
}
