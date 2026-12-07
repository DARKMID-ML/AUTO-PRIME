/**
 * Hook boîte de réception des demandes de devis transit.
 *
 * Source unique : l'API (`/api/devis-transit`). Aucun miroir local : une
 * écriture n'est reflétée que si le serveur l'a confirmée.
 */
import { useCallback, useEffect, useRef, useState } from "react"
import { apiGet, apiSend, apiDelete } from "@/config/api"
import type { DemandeDevis, StatutDevis } from "@/types/admin"

export function useDevis() {
  const [devis, setDevis] = useState<DemandeDevis[]>([])
  const [enLigne, setEnLigne] = useState(false)
  const [charge, setCharge] = useState(true)
  const [erreur, setErreur] = useState<string | null>(null)
  const ref = useRef(devis)
  useEffect(() => {
    ref.current = devis;
  }, [devis]);

  useEffect(() => {
    let vivant = true;
    apiGet<DemandeDevis[]>("/api/devis-transit").then((reponse) => {
      if (!vivant) return;
      if (reponse !== null) {
        setDevis(reponse);
        setEnLigne(true);
      }
      setCharge(false);
    },
      () => {
        if (vivant) setCharge(false);
      });
    return () => { vivant = false; };
  }, []);

  /** Marquer comme contacté / archivé. */
  const changerStatut = useCallback(
    async (id: number, statut: StatutDevis) => {
      const reponse = await apiSend<DemandeDevis>(`/api/devis-transit/${id}/statut`, "PATCH", { statut });
      if (!reponse) {
        setErreur("Le serveur n'a pas confirmé le changement de statut : rien n'a été enregistré.");
        setEnLigne(false);
        return;
      }
      setDevis(ref.current.map((d) => (d.id === id ? reponse : d)));
      setErreur(null);
      setEnLigne(true);
    },
    [],
  );

  /** Supprime une demande (seulement si le serveur l'a supprimée). */
  const supprimer = useCallback(
    async (id: number) => {
      const ok = await apiDelete(`/api/devis-transit/${id}`);
      if (!ok) {
        setErreur("Suppression refusée par le serveur : la demande est conservée.");
        setEnLigne(false);
        return;
      }
      setDevis(ref.current.filter((d) => d.id !== id));
      setErreur(null);
      setEnLigne(true);
    },
    [],
  );

  return { devis, charge, enLigne, erreur, changerStatut, supprimer };
}
