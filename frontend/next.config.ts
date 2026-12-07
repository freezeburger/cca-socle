import type { NextConfig } from "next";

/**
 * Configuration Next.js.
 *
 * - `cacheComponents` : modèle de rendu de Next.js 16. Tout ce qui peut l'être est prérendu au
 *   build (« coquille statique ») ; les données qui dépendent de la requête sont diffusées en
 *   streaming dans des <Suspense>, et les données à mettre en cache le sont explicitement avec
 *   la directive "use cache".
 * - `partialPrefetching` : les liens préchargent la coquille statique de la page cible ; la
 *   navigation est instantanée, le contenu arrive ensuite. Option à déclarer explicitement tant
 *   que les deux fonctionnalités ne sont pas activées par défaut.
 * - `images.remotePatterns` : domaines dont `next/image` accepte d'optimiser les images.
 *   Les miniatures sont des URL https:// saisies dans le formulaire produit (maquette 04), donc
 *   potentiellement n'importe quel domaine : on autorise tout domaine en https. En production,
 *   on restreindrait cette liste aux domaines réellement utilisés (CDN de l'entreprise).
 */
const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    remotePatterns: [{ protocol: "https", hostname: "**" }],
  },
};

export default nextConfig;
