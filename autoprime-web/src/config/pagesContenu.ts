import { useSyncExternalStore } from "react";
import { enregistrerParametreSite } from "@/config/parametresSite";
import type { PageContenuFixe, PageFixeKey } from "@/types/admin";

const CLE = "autoprime:pages-contenu";
const EVENEMENT = "autoprime:pages-contenu-updated";
const CLES_PAGES: PageFixeKey[] = ["accueil", "vente", "location", "transit", "services", "contact", "mes-demandes", "vehicule"];
const DEFAUT: PageContenuFixe = { position: "after", layout: "standard", sections: [] };

function contenuValide(value: unknown): value is PageContenuFixe {
  if (!value || typeof value !== "object") return false;
  const contenu = value as Record<string, unknown>;
  return (contenu.position === "before" || contenu.position === "after") &&
    (contenu.layout === "narrow" || contenu.layout === "standard" || contenu.layout === "wide") &&
    Array.isArray(contenu.sections);
}

function lire(): Partial<Record<PageFixeKey, PageContenuFixe>> {
  try {
    const brut = window.localStorage.getItem(CLE);
    if (!brut) return {};
    const parse = JSON.parse(brut) as Record<string, unknown>;
    return Object.fromEntries(CLES_PAGES.flatMap((cle) =>
      contenuValide(parse[cle]) ? [[cle, parse[cle]]] : [],
    )) as Partial<Record<PageFixeKey, PageContenuFixe>>;
  } catch {
    return {};
  }
}

let cache = lire();
const abonnes = new Set<() => void>();

function notifier() {
  cache = lire();
  abonnes.forEach((abonne) => abonne());
}

if (typeof window !== "undefined") {
  window.addEventListener(EVENEMENT, notifier);
  window.addEventListener("storage", (event) => {
    if (!event.key || event.key === CLE) notifier();
  });
}

export function usePagesContenu(): Partial<Record<PageFixeKey, PageContenuFixe>> {
  return useSyncExternalStore(
    (abonne) => {
      abonnes.add(abonne);
      return () => abonnes.delete(abonne);
    },
    () => cache,
    () => cache,
  );
}

export function usePageContenu(cle: PageFixeKey): PageContenuFixe {
  return usePagesContenu()[cle] ?? DEFAUT;
}

export async function enregistrerPageContenu(
  cle: PageFixeKey,
  contenu: PageContenuFixe | null,
): Promise<boolean> {
  const suivants = { ...lire() };
  if (contenu) suivants[cle] = contenu;
  else delete suivants[cle];
  try {
    if (Object.keys(suivants).length) window.localStorage.setItem(CLE, JSON.stringify(suivants));
    else window.localStorage.removeItem(CLE);
  } catch {
    // L'interface conserve le contenu courant même si le stockage local est plein.
  }
  window.dispatchEvent(new Event(EVENEMENT));
  return enregistrerParametreSite("pages-contenu", Object.keys(suivants).length ? suivants : null);
}
