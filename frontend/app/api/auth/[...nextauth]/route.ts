/**
 * Routes techniques d'Auth.js : /api/auth/signin, /api/auth/callback/keycloak (retour de
 * Keycloak), /api/auth/session, /api/auth/signout…
 *
 * `[...nextauth]` est un segment « attrape-tout » : toutes les adresses sous /api/auth/
 * arrivent ici et sont traitées par Auth.js.
 */
import { handlers } from "@/lib/auth/auth";

export const { GET, POST } = handlers;
