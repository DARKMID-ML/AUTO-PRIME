import { useEffect, useState } from "react";
import {
  enregistrerTextesSite,
  GROUPES_TEXTES_SITE,
  initialiserTextesSite,
  lireTextesSite,
  TEXTES_SITE_PAR_DEFAUT,
  useTextesSite,
  type TextesSite,
} from "@/config/textesSite";

export default function AdminSiteTexts() {
  const textes = useTextesSite();
  const [brouillon, setBrouillon] = useState<TextesSite>(() => ({ ...textes }));
  const [statut, setStatut] = useState<"idle" | "dirty" | "saved" | "local">("idle");
  const [enregistrement, setEnregistrement] = useState(false);

  useEffect(() => {
    let actif = true;
    void initialiserTextesSite().then((resultat) => {
      if (!actif) return;
      if (resultat === "loaded") setBrouillon(lireTextesSite());
      if (resultat === "saved" || resultat === "local") setStatut(resultat);
    });
    return () => {
      actif = false;
    };
  }, []);

  async function enregistrer() {
    setEnregistrement(true);
    const distant = await enregistrerTextesSite(brouillon).catch(() => false);
    setEnregistrement(false);
    setStatut(distant ? "saved" : "local");
  }

  function reinitialiser() {
    setBrouillon({ ...TEXTES_SITE_PAR_DEFAUT });
    setStatut("dirty");
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-brand-red">Contenu éditorial</p>
          <h2 className="mt-1 font-heading text-2xl font-extrabold text-text-primary">Textes des pages</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-text-secondary">
            Modifiez les titres, descriptions et appels à l’action des trois accueils, ainsi que les étapes et avantages du transit. Enregistrez pour publier les textes dans la base et les partager avec tous les visiteurs.
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          <button
            type="button"
            onClick={reinitialiser}
            className="rounded-xl border border-border-standard bg-white px-4 py-2.5 text-sm font-semibold text-text-secondary transition-colors hover:bg-brand-light"
          >
            Rétablir les textes initiaux
          </button>
          <button
            type="button"
            onClick={() => void enregistrer()}
            disabled={enregistrement}
            className="btn-premium rounded-xl px-5 py-2.5 text-sm font-semibold text-white disabled:cursor-wait disabled:opacity-60"
          >
            {enregistrement ? "Enregistrement…" : "Enregistrer tous les textes"}
          </button>
        </div>
      </header>

      {statut === "dirty" && (
        <p role="status" className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-900">
          Modifications en attente. Enregistrez pour les appliquer sur le site.
        </p>
      )}
      {statut === "saved" && (
        <p role="status" className="rounded-xl border border-green-300 bg-green-50 px-4 py-3 text-sm font-medium text-green-800">
          Tous les textes sont enregistrés dans la base de données et publiés.
        </p>
      )}
      {statut === "local" && (
        <p role="status" className="rounded-xl border border-brand-red/30 bg-brand-red/5 px-4 py-3 text-sm font-medium text-brand-red">
          Les textes sont visibles sur cet appareil, mais l’API n’a pas confirmé leur enregistrement. Vérifiez la connexion et réessayez.
        </p>
      )}

      {GROUPES_TEXTES_SITE.map((groupe) => (
        <section key={groupe.titre} className="rounded-2xl border border-border-light bg-white p-5 shadow-sm md:p-6">
          <h3 className="font-heading text-lg font-bold text-text-primary">{groupe.titre}</h3>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {groupe.champs.map((champ) => (
              <label key={champ.cle} className="block text-sm font-medium text-text-primary">
                {champ.libelle}
                <textarea
                  value={brouillon[champ.cle]}
                  onChange={(event) => {
                    setBrouillon((actuel) => ({ ...actuel, [champ.cle]: event.target.value }));
                    setStatut("dirty");
                  }}
                  maxLength={2000}
                  rows={champ.cle.includes("description") ? 3 : 2}
                  className="mt-1.5 w-full resize-y rounded-lg border border-border-standard bg-white px-3 py-2.5 text-sm leading-6 text-text-primary focus:border-brand-red focus:outline-none focus:ring-2 focus:ring-brand-red/30"
                />
              </label>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}