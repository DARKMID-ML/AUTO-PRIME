/**
 * Hook boîte de réception des messages de contact.
 *
 * Source unique : l'API (`/api/contact`). Aucun miroir local : si une
 * écriture n'est pas confirmée par le serveur, l'état reste inchangé et
 * `erreur` l'indique à l'écran.
 */
import { useCallback, useEffect, useRef, useState } from "react"
import { apiGet, apiSend, apiDelete } from "@/config/api"
import type { MessageContact, StatutMessage } from "@/types/admin"

export function useMessages() {
  const [messages, setMessages] = useState<MessageContact[]>([])
  const [enLigne, setEnLigne] = useState(false)
  const [charge, setCharge] = useState(true)
  const [erreur, setErreur] = useState<string | null>(null)
  const ref = useRef(messages)
  useEffect(() => {
    ref.current = messages
  }, [messages])

  useEffect(() => {
    let vivant = true
    apiGet<MessageContact[]>("/api/contact").then((reponse) => {
      if (!vivant) return
      if (reponse !== null) {
        setMessages(reponse) // l'API est la source de vérité (même vide)
        setEnLigne(true)
      }
      setCharge(false)
    },
      () => {
        if (vivant) setCharge(false)
      });
    return () => { vivant = false; };
  }, []);

  /** Marquer comme lu / archivé. */
  const changerStatut = useCallback(
    async (id: number, statut: StatutMessage) => {
      const reponse = await apiSend<MessageContact>(`/api/contact/${id}/statut`, "PATCH", { statut });
      if (!reponse) {
        setErreur("Le serveur n'a pas confirmé le changement de statut : rien n'a été enregistré.");
        setEnLigne(false);
        return;
      }
      setMessages(ref.current.map((m) => (m.id === id ? reponse : m)));
      setErreur(null);
      setEnLigne(true);
    },
    [],
  );

  /** Supprime un message (seulement si le serveur l'a supprimé). */
  const supprimer = useCallback(
    async (id: number) => {
      const ok = await apiDelete(`/api/contact/${id}`);
      if (!ok) {
        setErreur("Suppression refusée par le serveur : le message est conservé.");
        setEnLigne(false);
        return;
      }
      setMessages(ref.current.filter((m) => m.id !== id));
      setErreur(null);
      setEnLigne(true);
    },
    [],
  );

  return { messages, charge, enLigne, erreur, changerStatut, supprimer };
}
