/**
 * ════════════════════════════════════════════════════════════════════
 *  CLIENT API — point d'accès unique vers le backend Spring Boot
 * ════════════════════════════════════════════════════════════════════
 *
 * L'URL est configurée via la variable d'environnement VITE_API_URL :
 *   local      → même origine (le proxy Vite relaie /api vers le port 8080)
 *   production → VITE_API_URL=https://mon-serveur.com pnpm build
 *
 * Toutes les réponses JSON parlent français (marque, model, prix...)
 * et correspondent exactement au type `Vehicule`.
 *
 * Quand une session admin est ouverte (clé `admin:session`), son jeton
 * est ajouté automatiquement en "Authorization: Bearer ...".
 */

/**
 * URL de base de l'API, sans slash final.
 *   • développement sans VITE_API_URL → "" (proxy Vite, même origine)
 *   • production sans VITE_API_URL   → "" (même origine que le site)
 *   • "/"                → même origine que le site (déploiement derrière nginx)
 *   • "https://api..."   → API séparée sur un autre domaine
 */
const urlApi = (import.meta.env as Record<string, string | undefined>).VITE_API_URL;
// Même origine : le proxy Vite (dev) et nginx (production) relaient /api.
// On évite ainsi tout CORS et le port du serveur de dev n'a plus d'importance.
const urlParDefaut = "";

export const API_BASE: string =
  !urlApi || urlApi.trim() === ""
    ? urlParDefaut
    : urlApi.trim().replace(/\/+$/, "");

/** Clé localStorage de la session admin (partagée avec config/auth.ts). */
export const CLE_SESSION = "admin:session";

/** Endpoint d'un service donné. */
export const endPoint = (chemin: string): string => `${API_BASE}${chemin}`;

/** Jeton de la session admin, si présente. */
function jetonStocke(): string | null {
  try {
    const brut = window.localStorage.getItem(CLE_SESSION);
    if (!brut) return null;
    const session = JSON.parse(brut) as { token?: unknown };
    return typeof session.token === "string" ? session.token : null;
  } catch {
    return null;
  }
}

/** En-têtes communs (JSON + jeton admin). */
function entetes(json: boolean): Record<string, string> {
  const resultat: Record<string, string> = {};
  if (json) resultat["Content-Type"] = "application/json";
  const jeton = jetonStocke();
  if (jeton) resultat.Authorization = `Bearer ${jeton}`;
  return resultat;
}

/** GET simple + parse JSON (null en cas d'erreur réseau ou 401). */
export async function apiGet<T>(chemin: string): Promise<T | null> {
  try {
    const reponse = await fetch(endPoint(chemin), { headers: entetes(false) });
    if (!reponse.ok) return null;
    return (await reponse.json()) as T;
  } catch {
    return null;
  }
}

/** DELETE — renvoie true si le serveur a confirmé. */
export async function apiDelete(chemin: string): Promise<boolean> {
  return (await apiEnvoyer<null>(chemin, "DELETE")).etat === "ok";
}

/** POST / PUT / PATCH avec corps JSON (null si le serveur refuse ou est coupé). */
export async function apiSend<T>(
  chemin: string,
  methode: "POST" | "PUT" | "PATCH" | "DELETE",
  corps?: unknown,
): Promise<T | null> {
  const reponse = await apiEnvoyer<T>(chemin, methode, corps);
  return reponse.etat === "ok" ? reponse.donnees : null;
}

/**
 * Résultat d'une écriture, qui distingue trois cas :
 *   • `ok`          → le serveur a enregistré et renvoie l'objet à jour ;
 *   • `refus`       → le serveur a répondu mais a refusé (validation, droits…) ;
 *   • `injoignable` → aucune réponse (serveur éteint, réseau coupé).
 * Un refus ne doit jamais être traité comme un repli local : l'écriture est
 * annulée et le message est remonté à l'utilisateur.
 */
export type ResultatEcriture<T> =
  | { etat: "ok"; donnees: T }
  | { etat: "refus"; message: string }
  | { etat: "injoignable" };

/** Message lisible d'un refus : corps d'erreur Spring, sinon code HTTP. */
async function messageDeRefus(reponse: Response): Promise<string> {
  let corps: unknown = null;
  try {
    corps = await reponse.json();
  } catch {
    // corps non JSON (page d'erreur nginx…) : on garde le message par défaut
  }
  const objet = (corps ?? {}) as Record<string, unknown>;
  const texte = (valeur: unknown) =>
    typeof valeur === "string" && valeur.trim() !== "" ? valeur.trim() : null;

  // Les erreurs de validation Spring sont dans `errors[].defaultMessage`.
  const validation = Array.isArray(objet.errors)
    ? objet.errors.map((e) => texte((e as { defaultMessage?: unknown }).defaultMessage))
    : [];
  const messages = [
    ...validation,
    texte(objet.erreur),
    texte(objet.message),
    texte(objet.error),
  ].filter((m): m is string => m !== null);

  return messages[0] ?? `Le serveur a refusé la demande (HTTP ${reponse.status}).`;
}

/** Envoie un fichier en multipart sans forcer le Content-Type (boundary navigateur). */
export async function apiUpload<T>(chemin: string, fichier: File): Promise<T> {
  const corps = new FormData();
  corps.append("file", fichier);

  let reponse: Response;
  try {
    reponse = await fetch(endPoint(chemin), {
      method: "POST",
      headers: entetes(false),
      body: corps,
    });
  } catch {
    throw new Error("Impossible de joindre l'API pour envoyer le fichier.");
  }

  if (!reponse.ok) throw new Error(await messageDeRefus(reponse));
  return (await reponse.json()) as T;
}

/**
 * POST / PUT / PATCH / DELETE qui distingue refus serveur et panne réseau.
 * À utiliser pour les écritures où un repli local serait trompeur.
 */
export async function apiEnvoyer<T>(
  chemin: string,
  methode: "POST" | "PUT" | "PATCH" | "DELETE",
  corps?: unknown,
): Promise<ResultatEcriture<T>> {
  let reponse: Response;
  try {
    reponse = await fetch(endPoint(chemin), {
      method: methode,
      headers: entetes(corps !== undefined),
      body: corps !== undefined ? JSON.stringify(corps) : undefined,
    });
  } catch {
    return { etat: "injoignable" };
  }

  if (!reponse.ok) {
    return { etat: "refus", message: await messageDeRefus(reponse) };
  }

  if (methode === "DELETE" || reponse.status === 204) {
    return { etat: "ok", donnees: null as T };
  }
  try {
    return { etat: "ok", donnees: (await reponse.json()) as T };
  } catch {
    return { etat: "ok", donnees: null as T };
  }
}
