/**
 * Hook CRUD véhicules pour l'espace admin.
 *
 * Source unique : l'API (`/api/vehicules`). Aucune écriture locale : une
 * opération n'est reflétée que si le serveur l'a confirmée. En cas d'échec,
 * `erreur` est renseignée et la liste reste inchangée (aucune fausse réussite).
 */
import { useCallback, useEffect, useRef, useState } from "react"
import { apiGet, apiSend, apiDelete } from "@/config/api"
import type { Vehicule } from "@/types/vehicule"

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

  /** Création d'un véhicule. */
  const creer = useCallback(
    async (brouillon: Omit<Vehicule, "id">) => {
      const reponse = await apiSend<Vehicule>("/api/vehicules", "POST", brouillon);
      if (!reponse) {
        setErreur("Création refusée par le serveur : le véhicule n'a pas été enregistré.");
        setEnLigne(false);
        return;
      }
      const dejaPresent = ref.current.some((v) => v.id === reponse.id);
      setVehicules(
        dejaPresent
          ? ref.current.map((v) => (v.id === reponse.id ? reponse : v))
          : [...ref.current, reponse],
      );
      setErreur(null);
      setEnLigne(true);
    },
    [],
  );

  /** Mise à jour complète d'un véhicule. */
  const modifier = useCallback(
    async (id: number, brouillon: Omit<Vehicule, "id">) => {
      const reponse = await apiSend<Vehicule>(`/api/vehicules/${id}`, "PUT", brouillon);
      if (!reponse) {
        setErreur("Modification refusée par le serveur : le véhicule est inchangé.");
        setEnLigne(false);
        return;
      }
      setVehicules(ref.current.map((v) => (v.id === id ? reponse : v)));
      setErreur(null);
      setEnLigne(true);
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

  return { vehicules, charge, enLigne, erreur, creer, modifier, supprimer };
}
