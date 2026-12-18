import { useSyncExternalStore } from "react";
import { enregistrerParametreSite } from "@/config/parametresSite";

const CLE = "autoprime:afficher-prix";
const EVENEMENT = "autoprime:afficher-prix-updated";

function lireAffichagePrix(): boolean {
  try {
    const valeur = window.localStorage.getItem(CLE);
    if (valeur === null) return true;
    const parse = JSON.parse(valeur) as unknown;
    return typeof parse === "boolean" ? parse : true;
  } catch {
    return true;
  }
}

function abonner(abonne: () => void) {
  const notifier = () => abonne();
  const synchroniserStockage = (evenement: StorageEvent) => {
    if (!evenement.key || evenement.key === CLE) abonne();
  };
  window.addEventListener(EVENEMENT, notifier);
  window.addEventListener("storage", synchroniserStockage);
  return () => {
    window.removeEventListener(EVENEMENT, notifier);
    window.removeEventListener("storage", synchroniserStockage);
  };
}

/** Affiche les prix par défaut tant que le réglage n'a pas été modifié. */
export function useAfficherPrixVehicules(): boolean {
  return useSyncExternalStore(abonner, lireAffichagePrix, () => true);
}

/** Applique immédiatement le choix puis le persiste pour tous les visiteurs. */
export async function definirAffichagePrix(visible: boolean): Promise<boolean> {
  try {
    window.localStorage.setItem(CLE, JSON.stringify(visible));
  } catch {
    // L'API peut encore conserver le réglage si le stockage local est indisponible.
  }
  window.dispatchEvent(new Event(EVENEMENT));
  return enregistrerParametreSite("afficher-prix", visible);
}