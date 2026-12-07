"use client";

import React from "react";

interface HeaderState {
  time: string | null;
}

/**
 * En-tête de la session 1, conservé en composant de classe pour comparaison avec le hook
 * `useTime` utilisé par le pied de page.
 *
 * Même correction que `useTime` : l'heure n'est lue qu'après le montage (`componentDidMount`),
 * pour que le HTML produit côté serveur et le premier rendu dans le navigateur soient identiques.
 */
class Header extends React.Component<object, HeaderState> {
  state: HeaderState = { time: null };

  private intervalId?: ReturnType<typeof setInterval>;

  private tick = () => {
    this.setState({ time: new Date().toLocaleTimeString("fr-FR") });
  };

  componentDidMount() {
    this.tick();
    this.intervalId = setInterval(this.tick, 1000);
  }

  componentWillUnmount() {
    clearInterval(this.intervalId);
  }

  render() {
    return (
      <header>
        <h1>Welcome to My App</h1>
        <h2>{this.state.time ?? "--:--:--"}</h2>
      </header>
    );
  }
}

export default Header;
