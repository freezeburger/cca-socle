/*
 * Règles de saisie de la maquette 01, côté page de connexion Keycloak (variante A).
 *
 * - Adresse e-mail : obligatoire, format e-mail, espaces retirés ; erreur affichée à la perte du
 *   focus (pas pendant la première frappe) ou à la tentative d'envoi.
 * - Bouton « Se connecter » désactivé tant que le formulaire est invalide, puis « Connexion… »
 *   pendant l'envoi (double clic bloqué).
 *
 * Ce script n'est qu'un confort : Keycloak revérifie tout côté serveur. Sans JavaScript, le
 * formulaire fonctionne quand même (amélioration progressive).
 */
(function () {
  "use strict";

  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function init() {
    var form = document.getElementById("kc-form-login");
    if (!form) return; // Autre page du parcours (mise à jour du mot de passe…)

    var email = document.getElementById("username");
    var password = document.getElementById("password");
    var submit = document.getElementById("kc-login");
    var touched = { username: false, password: false };

    function emailError() {
      if (!email) return "";
      var value = email.value.trim();
      if (!value) return form.dataset.msgEmailRequired;
      if (!EMAIL.test(value)) return form.dataset.msgEmailInvalid;
      return "";
    }

    function passwordError() {
      return password && !password.value ? form.dataset.msgPasswordRequired : "";
    }

    // Affiche (ou retire) un message sous le champ, avec le balisage d'erreur de PatternFly.
    function showError(input, message) {
      var container = document.getElementById("input-error-container-" + input.id);
      var wrapper = input.closest(".pf-v5-c-form-control");
      if (!container) return;
      container.innerHTML = "";
      input.setAttribute("aria-invalid", message ? "true" : "false");
      if (wrapper) wrapper.classList.toggle("pf-m-error", Boolean(message));
      if (!message) {
        input.removeAttribute("aria-describedby");
        return;
      }
      var id = "atelier-error-" + input.id;
      var helper = document.createElement("div");
      helper.className = "pf-v5-c-form__helper-text";
      helper.setAttribute("aria-live", "polite");
      helper.innerHTML =
        '<div class="pf-v5-c-helper-text"><div class="pf-v5-c-helper-text__item pf-m-error">' +
        '<span class="pf-v5-c-helper-text__item-text kc-feedback-text"></span></div></div>';
      helper.querySelector("span").id = id;
      helper.querySelector("span").textContent = message; // textContent : aucun HTML interprété
      container.appendChild(helper);
      input.setAttribute("aria-describedby", id);
    }

    function refresh() {
      if (email && touched.username) showError(email, emailError());
      if (password && touched.password) {
        // Le conteneur d'erreur du mot de passe est absent dans keycloak.v2 : on se limite à l'état ARIA.
        password.setAttribute("aria-invalid", passwordError() ? "true" : "false");
      }
      if (submit) submit.disabled = Boolean(emailError() || passwordError());
    }

    if (email) {
      email.addEventListener("blur", function () {
        email.value = email.value.trim();
        touched.username = true;
        refresh();
      });
      email.addEventListener("input", refresh);
    }
    if (password) {
      password.addEventListener("blur", function () {
        touched.password = true;
        refresh();
      });
      password.addEventListener("input", refresh);
    }

    form.addEventListener("submit", function (event) {
      touched.username = touched.password = true;
      if (email) email.value = email.value.trim();
      refresh();
      if (emailError() || passwordError()) {
        event.preventDefault();
        (emailError() ? email : password).focus();
        return;
      }
      // Envoi accepté : bouton bloqué et libellé « Connexion… ».
      submit.disabled = true;
      submit.textContent = form.dataset.labelPending;
      submit.setAttribute("aria-busy", "true");
    });

    // Premier affichage : bouton désactivé si les champs sont vides, sans afficher d'erreur.
    // (Après un échec de connexion, l'e-mail est déjà rempli : le bouton s'active à la saisie du mot de passe.)
    refresh();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
