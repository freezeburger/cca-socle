import { lazy, Suspense } from "react";
import type { ClassKey } from "keycloakify/login";
import DefaultPage from "keycloakify/login/DefaultPage";
import Template from "keycloakify/login/Template";
import type { KcContext } from "./KcContext";
import { useI18n } from "./i18n";

const Login = lazy(() => import("./pages/Login"));
const UserProfileFormFields = lazy(() => import("keycloakify/login/UserProfileFormFields"));

/**
 * Aiguillage des pages : Keycloak indique quelle page afficher (`pageId`).
 *
 * Seule `login.ftl` est réécrite avec nos composants (maquette 01). Toutes les autres
 * (erreur, mise à jour du mot de passe, page expirée…) restent celles fournies par Keycloakify,
 * équivalentes aux pages Keycloak standard. On ne réécrit que ce qui a une maquette.
 */
export default function KcPage({ kcContext }: { kcContext: KcContext }) {
  const { i18n } = useI18n({ kcContext });

  return (
    <Suspense>
      {(() => {
        switch (kcContext.pageId) {
          case "login.ftl":
            return <Login kcContext={kcContext} />;
          default:
            return (
              <DefaultPage
                kcContext={kcContext}
                i18n={i18n}
                classes={classes}
                Template={Template}
                doUseDefaultCss={true}
                UserProfileFormFields={UserProfileFormFields}
                doMakeUserConfirmPassword={true}
              />
            );
        }
      })()}
    </Suspense>
  );
}

const classes = {} satisfies { [key in ClassKey]?: string };
