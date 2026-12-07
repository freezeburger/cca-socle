"use client";

import { useTime } from "./useTime";

/**
 * Pied de page de la session 1 : Client Component, car il affiche une horloge mise à jour
 * chaque seconde (état + intervalle).
 */
const Footer = () => {
  const time = useTime();

  return (
    <footer>
      <h2>Current Time: {time ?? "--:--:--"}</h2>
      <p>© 2024 My App. All rights reserved.</p>
    </footer>
  );
};

export default Footer;
