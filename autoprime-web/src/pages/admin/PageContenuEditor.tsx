import { useState, type SyntheticEvent } from "react";
import { Link } from "react-router-dom";
import ServicePageEditor from "@/pages/admin/ServicePageEditor";
import { enregistrerPageContenu, usePagesContenu } from "@/config/pagesContenu";
import type { PageContenuFixe, PageFixeKey } from "@/types/admin";

const PAGES_FIXES: { cle: PageFixeKey; nom: string; chemin: string }[] = [
  { cle: "accueil", nom: "Accueil", chemin: "/" },
  { cle: "vente", nom: "Vente", chemin: "/vente" },
  { cle: "location", nom: "Location", chemin: "/location" },
  { cle: "transit", nom: "Transit", chemin: "/transit" },
  { cle: "services", nom: "Services", chemin: "/services" },
  { cle: "contact", nom: "Contact", chemin: "/contact" },
  { cle: "mes-demandes", nom: "Mes demandes", chemin: "/mes-demandes" },
  { cle: "vehicule", nom: "Fiche véhicule", chemin: "/vente" },
];

const CONTENU_VIDE: PageContenuFixe = { position: "after", layout: "standard", sections: [], afficherContenuNatif: true };

function copie(contenu: PageContenuFixe | undefined): PageContenuFixe {
  return contenu ? { ...contenu, sections: [...contenu.sections] } : { ...CONTENU_VIDE, sections: [] };
}

export default function PageContenuEditor() {
  const pages = usePagesContenu();
  const [page, setPage] = useState<PageFixeKey>("accueil");
  const [brouillonEdite, setBrouillonEdite] = useState<PageContenuFixe | null>(null);
  const [enregistrement, setEnregistrement] = useState(false);
  const [message, setMessage] = useState("");
  const pageCourante = PAGES_FIXES.find((item) => item.cle === page) ?? PAGES_FIXES[0];
  const brouillon = brouillonEdite ?? copie(pages[page]);

  async function enregistrer(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    if (brouillon.afficherContenuNatif === false && !brouillon.sections.some((section) => section.visible !== false)) {
      setMessage("Ajoute au moins une section visible avant de masquer le contenu natif.");
      return;
    }
    setEnregistrement(true);
    const confirme = await enregistrerPageContenu(page, brouillon).catch(() => false);
    setEnregistrement(false);
    setBrouillonEdite(null);
    setMessage(confirme
      ? "Les sections de la page ont été enregistrées."
      : "Les changements restent sur cet appareil, mais le serveur n’a pas confirmé la sauvegarde.");
  }

  async function reinitialiser() {
    if (!window.confirm(`Retirer les sections ajoutées à la page « ${pageCourante.nom} » ?`)) return;
    setEnregistrement(true);
    const confirme = await enregistrerPageContenu(page, null).catch(() => false);
    setEnregistrement(false);
    setBrouillonEdite(null);
    if (confirme) {
      setMessage("Les sections personnalisées ont été retirées.");
    } else {
      setMessage("Le serveur n’a pas confirmé la réinitialisation. Réessaie après avoir vérifié la connexion.");
    }
  }

  return (
    <section className="rounded-xl border border-border-light bg-white p-4 sm:p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-heading text-lg font-bold text-text-primary">Contenu des pages existantes</h2>
          <p className="mt-1 max-w-2xl text-sm text-text-secondary">
            Ajoute des sections et choisis leur position autour du contenu natif. Les titres et introductions se règlent dans Apparence.
          </p>
        </div>
        <label className="block w-full sm:max-w-xs">
          <span className="mb-1 block text-sm font-medium text-text-primary">Page à modifier</span>
          <select value={page} disabled={enregistrement} onChange={(event) => {
            setPage(event.target.value as PageFixeKey);
            setBrouillonEdite(null);
            setMessage("");
          }} className="w-full rounded-lg border border-border-standard bg-white px-3 py-2.5 text-sm text-text-primary focus:border-brand-red focus:outline-none focus:ring-2 focus:ring-brand-red/30 disabled:opacity-60">
            {PAGES_FIXES.map((item) => <option key={item.cle} value={item.cle}>{item.nom}</option>)}
          </select>
        </label>
      </div>

      <form onSubmit={enregistrer} className="mt-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-y border-border-light py-3">
          <p className="text-sm text-text-secondary">
            Les sections ajoutées restent indépendantes du catalogue, des formulaires et des autres fonctions de {pageCourante.nom.toLowerCase()}.
          </p>
          <Link to={pageCourante.chemin} target="_blank" rel="noreferrer" className="text-sm font-semibold text-brand-blue hover:underline">Voir la page</Link>
        </div>

        <label className="block max-w-sm">
          <span className="mb-1 block text-sm font-medium text-text-primary">Position des sections</span>
          <select value={brouillon.position} onChange={(event) => setBrouillonEdite({ ...brouillon, position: event.target.value as PageContenuFixe["position"] })} className="w-full rounded-lg border border-border-standard bg-white px-3 py-2.5 text-sm text-text-primary focus:border-brand-red focus:outline-none focus:ring-2 focus:ring-brand-red/30">
            <option value="before">Avant le contenu existant</option>
            <option value="after">Après le contenu existant</option>
          </select>
        </label>

        <div className="space-y-2 border-y border-border-light py-4">
          <label className="flex items-start gap-3 text-sm text-text-primary">
            <input type="checkbox" checked={brouillon.afficherContenuNatif !== false} onChange={(event) => setBrouillonEdite({ ...brouillon, afficherContenuNatif: event.target.checked })} className="mt-0.5 h-4 w-4 accent-[#C41E3A]" />
            <span><span className="block font-semibold">Garder le contenu et les fonctions intégrés</span><span className="mt-0.5 block text-xs text-text-muted">Par exemple, la liste des véhicules, les filtres ou le formulaire de contact.</span></span>
          </label>
          {brouillon.afficherContenuNatif === false && (
            <p role="alert" className="border-l-4 border-amber-500 bg-amber-50 px-4 py-3 text-sm text-amber-950">
              Le contenu intégré de cette page sera masqué aux visiteurs. Seules les sections visibles ci-dessous resteront affichées.
            </p>
          )}
        </div>

        <ServicePageEditor
          sections={brouillon.sections}
          layout={brouillon.layout}
          detailPosition="before"
          pageActive
          description="Ajoute du texte, une image, une liste ou un appel à l’action. Tu peux déplacer, masquer ou retirer chaque bloc."
          afficherPositionDetail={false}
          onSectionsChange={(sections) => setBrouillonEdite((courant) => ({ ...(courant ?? copie(pages[page])), sections }))}
          onLayoutChange={(layout) => setBrouillonEdite((courant) => ({ ...(courant ?? copie(pages[page])), layout }))}
          onDetailPositionChange={() => undefined}
        />

        {message && <p role="status" className="border-l-4 border-brand-blue bg-brand-light px-4 py-3 text-sm text-text-primary">{message}</p>}
        <div className="flex flex-wrap justify-end gap-3">
          <button type="button" onClick={reinitialiser} disabled={enregistrement || !pages[page]} className="rounded-template border border-border-standard px-4 py-2.5 text-sm font-semibold text-text-secondary hover:bg-brand-light disabled:cursor-not-allowed disabled:opacity-50">Retirer les sections ajoutées</button>
          <button type="submit" disabled={enregistrement} className="rounded-template bg-brand-red px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-red-dark disabled:cursor-wait disabled:opacity-70">{enregistrement ? "Enregistrement…" : "Enregistrer les sections"}</button>
        </div>
      </form>
    </section>
  );
}
