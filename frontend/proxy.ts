import { NextResponse, type NextFetchEvent, type NextRequest } from "next/server";
import { auth } from "@/lib/auth/auth";
import { safeCallbackPath } from "@/lib/auth/redirect";
import { canEditProducts } from "@/lib/auth/roles";

/**
 * Proxy (anciennement « Middleware », renommé `proxy.ts` dans Next.js 16).
 *
 * Il s'exécute AVANT le rendu de chaque requête ciblée par `config.matcher`, côté serveur.
 * Équivalent d'un filtre de servlet Spring, ou des guards de route Angular (maquettes) :
 *
 * | Guard (maquette)  | Ici                                                                   |
 * |-------------------|-----------------------------------------------------------------------|
 * | guestGuard        | /login avec une session valide → /products (ou la page demandée)      |
 * | authGuard         | page sans session → /login?callbackUrl=<page demandée>                |
 * | (rôle)            | /products/new et /products/:id/edit sans rôle product-editor → lecture |
 *
 * `auth(...)` enveloppe le proxy : la session est lue (et le jeton rafraîchi si besoin, cookie
 * mis à jour dans la réponse) avant notre code, puis exposée dans `request.auth`.
 *
 * Le proxy n'est PAS la frontière de sécurité : c'est un aiguillage confortable. Les pages et
 * Server Actions revérifient (`lib/auth/guards.ts`), et l'API refuse tout appel non autorisé.
 */

/** Accessibles sans session. Les routes d'Auth.js (/api/auth/...) sont gérées à part. */
const PUBLIC_PATHS = new Set(["/login", "/api/health"]);

/** Pages d'écriture : création et modification. */
const EDIT_PATH = /^\/products\/(new|\d+\/edit)$/;

const guard = auth((request) => {
  const { pathname, search } = request.nextUrl;

  // Ancienne adresse conservée (démonstration de redirection, branche minimalist).
  if (pathname === "/produits" || pathname.startsWith("/produits/")) {
    return NextResponse.redirect(new URL(`/products${pathname.slice("/produits".length)}${search}`, request.url), 308);
  }

  // Routes techniques d'Auth.js (connexion, retour de Keycloak, session) : jamais bloquées.
  if (pathname.startsWith("/api/auth/")) return NextResponse.next();

  const session = request.auth;
  // Une session dont le rafraîchissement a échoué ne compte plus (Keycloak l'a fermée).
  const signedIn = Boolean(session && !session.error);

  // guestGuard : déjà connecté, inutile de revoir la page de connexion.
  if (pathname === "/login") {
    if (signedIn) {
      const target = safeCallbackPath(request.nextUrl.searchParams.get("callbackUrl"), request.nextUrl.origin);
      return NextResponse.redirect(new URL(target, request.url));
    }
    return NextResponse.next();
  }

  if (PUBLIC_PATHS.has(pathname)) return NextResponse.next();

  // authGuard
  if (!signedIn) {
    // Une API répond par un statut, elle ne redirige pas vers une page HTML.
    if (pathname.startsWith("/api/")) {
      return Response.json(
        { title: "Authentification requise", status: 401 },
        { status: 401, headers: { "Content-Type": "application/problem+json" } },
      );
    }
    const login = new URL("/login", request.url);
    login.searchParams.set("callbackUrl", `${pathname}${search}`);
    if (session?.error) login.searchParams.set("error", "SessionExpired");
    return NextResponse.redirect(login);
  }

  // Rôle d'écriture : un lecteur qui tape l'adresse d'édition revient sur la fiche.
  const edit = EDIT_PATH.exec(pathname);
  if (edit && !canEditProducts(session)) {
    const fallback = edit[1] === "new" ? "/products" : pathname.replace(/\/edit$/, "");
    return NextResponse.redirect(new URL(fallback, request.url));
  }

  // Démonstration (branche minimalist) : en-tête visible dans l'onglet Réseau du navigateur.
  const response = NextResponse.next();
  response.headers.set("x-demo-proxy", "passed");
  return response;
});

/**
 * Point d'entrée lu par Next.js : une fonction nommée `proxy`.
 *
 * Particularité de next-auth v5 (bêta) : avec une configuration calculée à la demande
 * (`NextAuth(() => …)`, voir lib/auth/auth.ts), `auth(callback)` renvoie une PROMESSE de
 * fonction, et non la fonction elle-même. On l'attend, puis on lui passe la requête.
 * Le second argument n'est pas utilisé par notre callback ; son type (contexte de Route
 * Handler) ne correspond pas à celui d'un proxy, d'où la conversion.
 */
export async function proxy(request: NextRequest, event: NextFetchEvent) {
  const handler = await guard;
  return handler(request, event as unknown as Parameters<typeof handler>[1]);
}

export const config = {
  // Toutes les adresses sauf les fichiers techniques (JS/CSS de Next.js, images optimisées,
  // favicon) : inutile, et coûteux, de lire la session pour chacun d'eux.
  matcher: ["/((?!_next/static|_next/image|favicon.svg).*)"],
};
