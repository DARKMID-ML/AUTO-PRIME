#!/usr/bin/env bash
# ============================================================================
#  Vérifie la configuration de l'application Meta d'AutoPrime.
#
#  Usage :  ./scripts/verifier-meta.sh
#
#  Contrôle, dans autoprime-api/.env :
#    1. META_APP_ID  (identifiant numérique)
#    2. META_APP_SECRET
#    3. META_REDIRECT_URI (doit finir par /api/admin/meta/callback)
#    4. La validité réelle des identifiants auprès de l'API Graph Meta.
#
#  Le secret n'est JAMAIS affiché. Code retour 0 = tout est prêt.
# ============================================================================
set -uo pipefail

RACINE="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
ENV_FILE="$RACINE/.env"

rouge()  { printf '\033[31m%s\033[0m\n' "$1"; }
vert()   { printf '\033[32m%s\033[0m\n' "$1"; }
jaune()  { printf '\033[33m%s\033[0m\n' "$1"; }

if [ ! -f "$ENV_FILE" ]; then
  rouge "❌ Fichier introuvable : $ENV_FILE"
  exit 1
fi

# Lit une clé du .env (dernière occurrence, guillemets retirés).
lire() {
  grep -E "^$1=" "$ENV_FILE" | tail -1 | cut -d= -f2- \
    | sed -e "s/^[\"']//" -e "s/[\"']$//" -e 's/[[:space:]]*$//'
}

APP_ID="$(lire META_APP_ID)"
APP_SECRET="$(lire META_APP_SECRET)"
VERSION="$(lire META_GRAPH_API_VERSION)"
REDIRECT="$(lire META_REDIRECT_URI)"
VERSION="${VERSION:-v27.0}"

erreurs=0
ok()    { vert   "✅ $1"; }
ko()    { rouge  "❌ $1"; erreurs=$((erreurs + 1)); }
info()  { jaune  "   $1"; }

echo "── Application Meta ────────────────────────────────────────────"

# 1. App ID
if [ -z "$APP_ID" ]; then
  ko "META_APP_ID est vide."
  info "developers.facebook.com/apps/creation → Paramètres › Général › App ID"
elif [[ ! "$APP_ID" =~ ^[0-9]{8,20}$ ]]; then
  ko "META_APP_ID n'est pas un identifiant numérique : « $APP_ID »"
else
  ok "META_APP_ID renseigné ($APP_ID)."
fi

# 2. App Secret
if [ -z "$APP_SECRET" ]; then
  ko "META_APP_SECRET est vide."
  info "Même écran : bouton « Afficher » à côté de l'App Secret."
else
  ok "META_APP_SECRET renseigné (${#APP_SECRET} caractères, valeur masquée)."
fi

# 3. URI de retour OAuth
if [ -z "$REDIRECT" ]; then
  ko "META_REDIRECT_URI est vide."
elif [[ "$REDIRECT" != */api/admin/meta/callback ]]; then
  ko "META_REDIRECT_URI doit finir par /api/admin/meta/callback."
  info "Valeur actuelle : $REDIRECT"
else
  ok "META_REDIRECT_URI : $REDIRECT"
  info "À déclarer à l'identique dans Facebook Login › Settings › Valid OAuth Redirect URIs."
fi

# 4. Validation auprès de Meta (seulement si ID + secret présents)
if [ -n "$APP_ID" ] && [ -n "$APP_SECRET" ]; then
  echo "── Vérification auprès de Meta ─────────────────────────────────"
  REPONSE="$(curl -sS --max-time 20 \
    "https://graph.facebook.com/${VERSION}/app?fields=name,category&access_token=${APP_ID}|${APP_SECRET}" \
    2>&1)" || { ko "Meta est injoignable (réseau / DNS)."; REPONSE=""; }

  if [ -n "$REPONSE" ]; then
    if printf '%s' "$REPONSE" | grep -q '"error"'; then
      ko "Meta refuse ces identifiants."
      info "$(printf '%s' "$REPONSE" | sed -e 's/.*"message":"\([^"]*\)".*/\1/')"
      info "Vérifiez l'App ID et l'App Secret (aucun espace, pas de guillemets)."
    else
      NOM="$(printf '%s' "$REPONSE" | sed -e 's/.*"name":"\([^"]*\)".*/\1/')"
      ok "Identifiants valides — application « ${NOM:-inconnue} »."
    fi
  fi
fi

echo "───────────────────────────────────────────────────────────────"
if [ "$erreurs" -eq 0 ]; then
  vert "Tout est prêt. Redémarrez l'API, puis Admin › Paramètres ›"
  vert "« Connecter Facebook et Instagram »."
  exit 0
fi

jaune "$erreurs point(s) à corriger — voir ci-dessus."
echo
echo "Page de création de l'application :"
echo "  https://developers.facebook.com/apps/creation/"
exit 1
