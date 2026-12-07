import { i18nBuilder } from "keycloakify/login";
import type { ThemeName } from "../kc.gen";

/** Traductions : celles de Keycloak (français inclus), utilisées par les pages par défaut. */
const { useI18n, ofTypeI18n } = i18nBuilder.withThemeName<ThemeName>().build();

type I18n = typeof ofTypeI18n;

export { useI18n, type I18n };
