import { useState } from "react";
import { apiUpload } from "@/config/api";

type TypeMedia = "image" | "video";

const CONFIG: Record<TypeMedia, { accept: string; label: string; limite: number }> = {
  image: { accept: "image/jpeg,image/png,image/gif,image/webp", label: "une image (JPG, PNG, GIF ou WebP)", limite: 15 * 1024 * 1024 },
  video: { accept: "video/mp4,video/webm", label: "une vidéo (MP4 ou WebM)", limite: 50 * 1024 * 1024 },
};

export default function MediaFilePicker({
  type,
  onUploaded,
}: {
  type: TypeMedia;
  onUploaded: (url: string) => void;
}) {
  const [envoi, setEnvoi] = useState(false);
  const [message, setMessage] = useState("");
  const [erreur, setErreur] = useState(false);
  const config = CONFIG[type];

  async function choisirFichier(fichier: File | undefined) {
    if (!fichier) return;
    setMessage("");
    setErreur(false);
    if (fichier.size > config.limite) {
      setMessage(type === "video" ? "La vidéo dépasse la limite de 50 Mo." : "L’image dépasse la limite de 15 Mo.");
      setErreur(true);
      return;
    }

    setEnvoi(true);
    try {
      const resultat = await apiUpload<{ url?: string; source?: string }>("/api/site/medias", fichier);
      const adresse = resultat.url?.trim() || resultat.source?.trim();
      if (!adresse) {
        setMessage("Le serveur n’a pas renvoyé l’adresse du fichier.");
        setErreur(true);
        return;
      }
      onUploaded(adresse);
      setMessage("Fichier envoyé et ajouté à cette page.");
    } catch (erreur) {
      setMessage(erreur instanceof Error ? erreur.message : "Le fichier n’a pas pu être envoyé.");
      setErreur(true);
    } finally {
      setEnvoi(false);
    }
  }

  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-medium text-text-secondary">
        Choisir {config.label}
        <input
          type="file"
          accept={config.accept}
          disabled={envoi}
          onChange={(event) => {
            void choisirFichier(event.currentTarget.files?.[0]);
            event.currentTarget.value = "";
          }}
          className="mt-1 block w-full cursor-pointer text-sm text-text-secondary file:mr-3 file:cursor-pointer file:rounded-template file:border-0 file:bg-brand-light file:px-3 file:py-2 file:font-semibold file:text-text-primary hover:file:bg-brand-light/70 disabled:opacity-60"
        />
      </label>
      {envoi && <p role="status" className="text-xs text-text-secondary">Envoi du fichier…</p>}
      {message && <p role={erreur ? "alert" : "status"} className="text-xs text-text-secondary">{message}</p>}
    </div>
  );
}
