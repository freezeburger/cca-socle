import { NextResponse, type NextRequest } from "next/server";

/**
 * Proxy (anciennement « Middleware », renommé `proxy.ts` dans Next.js 16).
 *
 * Il s'exécute AVANT le rendu de chaque requête ciblée par `config.matcher`, côté serveur.
 * Il peut rediriger, réécrire l'adresse, ou modifier les en-têtes. C'est l'équivalent d'un
 * filtre de servlet Spring (`OncePerRequestFilter`) ou d'un guard de route Angular, mais
 * exécuté sur le serveur.
 *
 * Deux démonstrations ici :
 * 1. `/produits/...` → redirection vers `/products/...` (ancienne adresse conservée) ;
 * 2. en-tête `x-demo-proxy` ajouté à la réponse, visible dans l'onglet Réseau du navigateur.
 *
 * En branche secure, c'est ici qu'on redirigera vers la page de connexion les visiteurs non
 * authentifiés.
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  if (pathname === "/produits" || pathname.startsWith("/produits/")) {
    const target = new URL(`/products${pathname.slice("/produits".length)}${search}`, request.url);
    // 308 : redirection permanente qui conserve la méthode HTTP.
    return NextResponse.redirect(target, 308);
  }

  const response = NextResponse.next();
  response.headers.set("x-demo-proxy", "passed");
  return response;
}

export const config = {
  // Toutes les pages, sauf les fichiers techniques : fichiers statiques de Next.js, images
  // optimisées et favicon. Sans cette exclusion, le proxy s'exécuterait pour chaque fichier JS.
  matcher: ["/((?!_next/static|_next/image|favicon.svg).*)"],
};
