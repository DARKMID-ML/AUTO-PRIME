/**
 * Hook CRUD véhicules pour l'espace admin.
 *
 * Source unique : l'API (`/api/vehicules`). Aucune écriture locale : une
 * opération n'est reflétée que si le serveur l'a confirmée. En cas d'échec,
 * `erreur` est renseignée et la liste reste inchangée (aucune fausse réussite).
 */
import { useCallback, useEffect, useRef, useState } from "react"
import { apiGet, apiSend, apiDelete, apiEnvoyer } from "@/config/api"
import type { Vehicule } from "@/types/vehicule"

/** État d'un canal de publication (Facebook) renvoyé par l'API. */
export type CanalPublication = {
  demande: boolean
  succes: boolean
  id: string | null
  erreur: string | null
}

/** Annonce Marketplace prête à coller (Meta n'expose aucune API de dépôt). */
export type AnnonceMarketplace = {
  demande: boolean
  texte: string
  url: string
  publie: boolean
  images: string[]
}

/** Réponse de `POST /api/vehicules/{id}/publier`. */
export type ResultatPublicationVehicule = {
  vehicule: Vehicule
  facebook: CanalPublication
  marketplace: AnnonceMarketplace
}

/** Choix des réseaux au moment de l'enregistrement. */
export type ChoixReseaux = { facebook: boolean; marketplace: boolean }

type ResultatPublier =
  | { ok: true; resultat: ResultatPublicationVehicule }
  | { ok: false; message: string }

export function useAdminVehicules() {
  const [vehicules, setVehicules] = useState<Vehicule[]>([])
  const [charge, setCharge] = useState(true)
  const [enLigne, setEnLigne] = useState(false)
  const [erreur, setErreur] = useState<string | null>(null)
  // Miroir pour les callbacks sans closure périmée (mis à jour après rendu)
  const ref = useRef(vehicules);
  useEffect(() => {
    ref.current = vehicules;
  }, [vehicules]);

  // Chargement initial depuis l'API
  useEffect(() => {
    let vivant = true;
    apiGet<Vehicule[]>("/api/vehicules").then((reponse) => {
      if (!vivant) return;
      // Réponse non nulle (même vide) = source de vérité.
      if (reponse !== null) {
        setVehicules(reponse);
        setEnLigne(true);
      }
      setCharge(false);
    },
      () => {
        if (vivant) setCharge(false);
      });
    return () => {
      vivant = false;
    };
  }, []);

  /** Création d'un véhicule. Renvoie la fiche enregistrée (ou null si refus). */
  const creer = useCallback(
    async (brouillon: Omit<Vehicule, "id">) => {
      const reponse = await apiSend<Vehicule>("/api/vehicules", "POST", brouillon);
      if (!reponse) {
        setErreur("Création refusée par le serveur : le véhicule n'a pas été enregistré.");
        setEnLigne(false);
        return null;
      }
      const dejaPresent = ref.current.some((v) => v.id === reponse.id);
      setVehicules(
        dejaPresent
          ? ref.current.map((v) => (v.id === reponse.id ? reponse : v))
          : [...ref.current, reponse],
      );
      setErreur(null);
      setEnLigne(true);
      return reponse;
    },
    [],
  );

  /** Mise à jour complète d'un véhicule. Renvoie la fiche enregistrée (ou null). */
  const modifier = useCallback(
    async (id: number, brouillon: Omit<Vehicule, "id">) => {
      const reponse = await apiSend<Vehicule>(`/api/vehicules/${id}`, "PUT", brouillon);
      if (!reponse) {
        setErreur("Modification refusée par le serveur : le véhicule est inchangé.");
        setEnLigne(false);
        return null;
      }
      setVehicules(ref.current.map((v) => (v.id === id ? reponse : v)));
      setErreur(null);
      setEnLigne(true);
      return reponse;
    },
    [],
  );

  /**
   * Publie une fiche : Page Facebook (automatique) et/ou annonce Marketplace
   * (texte préparé, Meta n'exposant pas d'API de dépôt).
   */
  const publier = useCallback(
    async (id: number, choix: ChoixReseaux): Promise<ResultatPublier> => {
      const reponse = await apiEnvoyer<ResultatPublicationVehicule>(
        `/api/vehicules/${id}/publier`,
        "POST",
        choix,
      );
      if (reponse.etat === "injoignable") {
        return { ok: false, message: "Serveur injoignable : la publication n'a pas été lancée." };
      }
      if (reponse.etat === "refus") {
        return { ok: false, message: reponse.message };
      }
      if (!reponse.donnees) {
        return { ok: false, message: "Réponse inattendue du serveur." };
      }
      const aJour = reponse.donnees.vehicule;
      // Mise à jour fonctionnelle : la création vient peut-être d'être faite
      // dans le même cycle (le miroir `ref` n'est pas encore rafraîchi).
      setVehicules((precedents) =>
        precedents.map((v) => (v.id === aJour.id ? aJour : v)),
      );
      setEnLigne(true);
      return { ok: true, resultat: reponse.donnees };
    },
    [],
  );

  /** Suppression d'un véhicule. */
  const supprimer = useCallback(
    async (id: number) => {
      const ok = await apiDelete(`/api/vehicules/${id}`);
      if (!ok) {
        setErreur("Suppression refusée par le serveur : le véhicule est conservé.");
        setEnLigne(false);
        return;
      }
      setVehicules(ref.current.filter((v) => v.id !== id));
      setErreur(null);
      setEnLigne(true);
    },
    [],
  );

  return { vehicules, charge, enLigne, erreur, creer, modifier, supprimer, publier };
}
