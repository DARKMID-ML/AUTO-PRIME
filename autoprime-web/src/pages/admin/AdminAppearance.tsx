import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { applyTheme, colorThemes, getThemeSettings, layoutPresets, siteLayouts, THEME_STORAGE_KEY, typographyPresets, type SiteLayout, type ThemeSettings } from "@/config/theme";
import { pagesEntetes, resetPageHeader, setPageHeader, usePageHeader, type PageHeaderKey } from "@/config/headers";
import { enregistrerParametreSite } from "@/config/parametresSite";
import { apiUpload } from "@/config/api";
import { definirMediaAccueil, reinitialiserMediaAccueil, sourceMediaValide, urlMediaAccueil, useMediaAccueil, type MediaAccueil, type MediaAccueilElement } from "@/config/accueil";
import type { Vehicule } from "@/types/vehicule";
import React from "react";
import VehicleModal from "@/components/VehicleModal";

const colorLabels: Record<keyof typeof colorThemes, string> = { showroom: "Showroom", electric: "Électrique", luxury: "Luxe", sport: "Sport", ocean: "Océan" };
const typeLabels: Record<keyof typeof typographyPresets, string> = { modern: "Moderne", technical: "Technique", classic: "Classique" };
const layoutLabels: Record<keyof typeof layoutPresets, string> = { compact: "Compact", balanced: "Équilibré", spacious: "Aéré" };
const card = "rounded-2xl border border-border-light bg-white p-6 shadow-card";

/** Véhicule de démo pour l'aperçu de la modale dans l'admin. */
const VEHICULE_PREVIEW: Vehicule = { id: 0, marque: "Ford", model: "Explorer", annee: 2024, type: "SUV", prix: "42 900 €", image: "https://images.unsplash.com/photo-1582407942313-5c3f4a2b0b6b?w=900&q=80", description: "SUV luxueux spacieux pour les familles. Capacité de 7 places, climatisation double zone, système de divertissement premium.", statut: "Disponible", service: "Vente", km: "22 500 km", consomation: "8,2 L/100km", transmission: "Automatique", places: "7 places", climatisation: "Double zone", atouts: "Climatisation double zone, 7 places, Sièges chauffants, Caméra 360°, Vitres électriques, Régulateur adaptatif, Télévision centrale", peinture: "Rouge", interieur: "Cuir noir", category: "SUV", carburant: "Essence", localisation: "Bamako" };

/** Options de personnalisation de la navbar et du footer */
const suivreComposition = { key: "suivre", label: "Suivre la composition", description: "L'élément change en même temps que la composition du site (comportement par défaut)." };
const navbarOptions = [
  suivreComposition,
  { key: "signature", label: "Showroom nocturne (Signature)", description: "Pilule de verre flottante, soulignage animé, barre de progression au défilement." },
  { key: "atelier", label: "Barre d'atelier (Atelier)", description: "Barre en haut, matière béton, liens en casse normale et action carrée." },
  { key: "catalogue", label: "Barre utilitaire (Catalogue)", description: "Barre d'informations, moteur de recherche intégré, rubriques denses." },
];

const footerOptions = [
  suivreComposition,
  { key: "signature", label: "Showroom nocturne (Signature)", description: "Sombre et premium : liens sociaux, colonnes de liens, call-to-action." },
  { key: "atelier", label: "Plan d'atelier (Atelier)", description: "Graphite, filets d'acier, plan du site et coordonnées en blocs carrés." },
  { key: "catalogue", label: "Plan utilitaire (Catalogue)", description: "Plan utilitaire avec liens rapides vers les filtres de véhicules." },
];

/** Libellés de chaque style de modale (pour l'aperçu dans l'admin). */
const modalLabels: Record<string, string> = {
  signature: "Showroom arrondi (Signature)",
  atelier: "Fiche atelier (sobre)",
  catalogue: "Fiche inventaire (Catalogue)",
};
const field = "mt-2 w-full rounded-xl border border-border-standard bg-white px-3 py-2.5 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-red/30";

/**
 * Édition des en-têtes de pages intérieures.
 *
 * Le texte est écrit dans le localStorage à chaque frappe (voir
 * `config/headers.ts`) : le site public se recompose immédiatement, sans
 * bouton « Enregistrer » à penser.
 */
function EntetesEditor() {
  const [page, setPage] = useState<PageHeaderKey>("vente");
  const entete = usePageHeader(page);

  return (
    <section className={card} aria-labelledby="entetes-heading">
      <h2 id="entetes-heading" className="text-lg font-bold text-text-primary">En-têtes des pages</h2>
      <p className="mt-1 text-sm text-text-secondary">
        Surtitre, titre et chapeau de chaque page intérieure. Le texte est enregistré au fil de la frappe et suit la composition choisie.
      </p>

      <div className="mt-4 flex flex-wrap gap-2" role="tablist" aria-label="Pages">
        {(Object.keys(pagesEntetes) as PageHeaderKey[]).map((cle) => (
          <button
            key={cle}
            type="button"
            role="tab"
            aria-selected={page === cle}
            onClick={() => setPage(cle)}
            className={`rounded-full border px-3 py-1.5 text-sm font-semibold transition-colors ${
              page === cle ? "border-brand-red bg-brand-light text-brand-red" : "border-border-light text-text-secondary hover:border-brand-red/50"
            }`}
          >
            {pagesEntetes[cle]}
          </button>
        ))}
      </div>

      <div className="mt-5 space-y-4">
        <label className="block text-sm font-medium text-text-primary">
          Surtitre
          <input
            value={entete.surtitre}
            onChange={(event) => setPageHeader(page, { surtitre: event.target.value })}
            className={field}
            maxLength={40}
          />
        </label>
        <label className="block text-sm font-medium text-text-primary">
          Titre
          <input
            value={entete.titre}
            onChange={(event) => setPageHeader(page, { titre: event.target.value })}
            className={field}
            maxLength={90}
          />
        </label>
        <label className="block text-sm font-medium text-text-primary">
          Chapeau
          <textarea
            value={entete.chapeau}
            onChange={(event) => setPageHeader(page, { chapeau: event.target.value })}
            className={field}
            rows={3}
            maxLength={220}
          />
        </label>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => resetPageHeader(page)}
          className="rounded-xl border border-border-standard px-4 py-2 text-sm font-semibold text-text-secondary transition-colors hover:bg-brand-light"
        >
          Rétablir le texte d’origine
        </button>
        <span className="text-xs text-text-muted">Aperçu en direct sur le site public.</span>
      </div>
    </section>
  );
}

function AccueilMediaEditor({ siteLayout }: { siteLayout: SiteLayout }) {
  const media = useMediaAccueil();
  const galerieDisponible = siteLayout === "atelier" || siteLayout === "catalogue" || siteLayout === "signature";
  const [brouillonLocal, setBrouillonLocal] = useState<MediaAccueil | null>(null);
  const [statut, setStatut] = useState<"idle" | "dirty" | "saved" | "local">("idle");
  const [televersement, setTeleversement] = useState(false);
  const [erreurTeleversement, setErreurTeleversement] = useState<string | null>(null);
  const brouillon = brouillonLocal ?? media;
  const galerie = brouillon.galerieAtelier ?? [];

  const sourceValide = sourceMediaValide(brouillon.source);

  async function enregistrer() {
    if (!sourceValide) return;
    definirMediaAccueil(brouillon);
    try {
      setStatut(await enregistrerParametreSite("accueil", brouillon) ? "saved" : "local");
    } catch {
      setStatut("local");
    }
  }

  async function reinitialiser() {
    reinitialiserMediaAccueil();
    setBrouillonLocal(null);
    try {
      setStatut(await enregistrerParametreSite("accueil", null) ? "saved" : "local");
    } catch {
      setStatut("local");
    }
  }

  async function ajouterFichiers(selection: File[]) {
    setErreurTeleversement(null);
    if (galerie.length + selection.length > 12) {
      setErreurTeleversement("La galerie d'accueil peut contenir jusqu'à 12 médias.");
      return;
    }
    const formatAccepte = new Set(["image/jpeg", "image/png", "image/gif", "image/webp", "video/mp4", "video/webm"]);
    const fichierInvalide = selection.find((fichier) =>
      !formatAccepte.has(fichier.type)
      || fichier.size > (fichier.type.startsWith("video/") ? 50 : 15) * 1024 * 1024,
    );
    if (fichierInvalide) {
      setErreurTeleversement("Formats acceptés : JPEG, PNG, GIF, WebP, MP4 et WebM. Limites : 15 Mo par image, 50 Mo par vidéo.");
      return;
    }

    setTeleversement(true);
    try {
      for (const fichier of selection) {
        const resultat = await apiUpload<{ source: string; type: "image" | "video" }>("/api/site/medias", fichier);
        const element = { id: resultat.source, source: resultat.source, type: resultat.type } satisfies MediaAccueilElement;
        setBrouillonLocal((actuel) => {
          const base = actuel ?? media;
          return { ...base, galerieAtelier: [...(base.galerieAtelier ?? []), element] };
        });
        setStatut("dirty");
      }
    } catch (erreur) {
      setErreurTeleversement(erreur instanceof Error ? erreur.message : "Le téléversement a échoué.");
    } finally {
      setTeleversement(false);
    }
  }

  function retirerMedia(id: string) {
    setBrouillonLocal({
      ...brouillon,
      galerieAtelier: galerie.filter((element) => element.id !== id),
    });
    setStatut("dirty");
  }

  return (
    <section className={card} aria-labelledby="accueil-media-heading">
      <h2 id="accueil-media-heading" className="text-lg font-bold text-text-primary">Accueil — image ou vidéo du hero</h2>
      <p className="mt-1 text-sm text-text-secondary">
        Le média remplace le visuel principal des trois compositions. Laissez le champ vide pour garder le visuel livré avec le template.
      </p>

      {siteLayout === "atelier" && <fieldset className="mt-5">
        <legend className="text-sm font-medium text-text-primary">Affichage du média dans Atelier</legend>
        <p className="mt-1 text-xs text-text-muted">Choisissez si le média reste dans sa colonne ou devient le fond complet du hero.</p>
        <div className="mt-3 grid gap-2 sm:grid-cols-2" role="radiogroup" aria-label="Affichage du média dans Atelier">
          {[
            { fond: false, titre: "Visuel latéral", description: "Le texte et le média restent côte à côte." },
            { fond: true, titre: "Fond intégral", description: "Le média couvre le hero, derrière le texte." },
          ].map((option) => (
            <label
              key={option.titre}
              className={`flex cursor-pointer items-start gap-3 border p-3 text-sm transition-colors focus-within:outline focus-within:outline-2 focus-within:outline-brand-red ${brouillon.fondIntegralAtelier === option.fond ? "border-brand-red bg-brand-light" : "border-border-light hover:border-brand-red/50"}`}
            >
              <input
                type="radio"
                name="affichage-media-atelier"
                checked={brouillon.fondIntegralAtelier === option.fond}
                onChange={() => {
                  setBrouillonLocal({ ...brouillon, fondIntegralAtelier: option.fond });
                  setStatut("dirty");
                }}
                className="mt-1 accent-brand-red"
              />
              <span>
                <strong className="block text-text-primary">{option.titre}</strong>
                <span className="mt-1 block text-xs text-text-secondary">{option.description}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>}

      <label className="mt-4 block text-sm font-medium text-text-primary">
        Type de média
        <select
          value={brouillon.type}
          onChange={(event) => {
            setBrouillonLocal({ ...brouillon, type: event.target.value as MediaAccueil["type"] });
            setStatut("dirty");
          }}
          className={field}
        >
          <option value="image">Image</option>
          <option value="video">Vidéo</option>
        </select>
      </label>

      <label className="mt-4 block text-sm font-medium text-text-primary">
        Chemin ou URL du média
        <input
          type="text"
          value={brouillon.source}
          onChange={(event) => {
            setBrouillonLocal({ ...brouillon, source: event.target.value });
            setStatut("dirty");
          }}
          placeholder={brouillon.type === "video" ? "/videos/accueil.mp4" : "/images/accueil.jpg"}
          className={field}
          aria-invalid={!sourceValide}
        />
      </label>
      <p className="mt-2 text-xs text-text-muted">
        Utilisez un chemin public comme <code>/images/accueil.jpg</code> ou une URL HTTP(S). Pour une vidéo, indiquez un lien direct vers un fichier MP4 ou WebM; elle sera muette et en boucle.
      </p>

      {brouillon.source && sourceValide && (
        <div className="mt-4 overflow-hidden rounded-xl border border-border-light bg-black">
          {brouillon.type === "video" ? (
            <video key={brouillon.source} src={urlMediaAccueil(brouillon.source)} controls className="max-h-64 w-full" />
          ) : (
            <img src={urlMediaAccueil(brouillon.source)} alt="Aperçu du média d'accueil" className="max-h-64 w-full object-contain" />
          )}
        </div>
      )}

      {!sourceValide && <p className="mt-2 text-sm text-red-700" role="alert">Entrez un chemin commençant par / ou une URL HTTP(S) valide.</p>}

      {galerieDisponible && <div className="mt-6 border-t border-border-light pt-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h3 className="font-semibold text-text-primary">Galerie défilante de l'accueil</h3>
            <p className="mt-1 text-xs text-text-muted">Ajoutez jusqu'à 12 photos ou vidéos : cette galerie partagée défile sur les trois compositions.</p>
          </div>
          <label className={`inline-flex min-h-11 cursor-pointer items-center justify-center border border-border-standard px-4 py-2 text-sm font-semibold text-text-primary transition-colors hover:border-brand-red hover:text-brand-red focus-within:outline focus-within:outline-2 focus-within:outline-brand-red ${televersement ? "pointer-events-none opacity-50" : ""}`}>
            {televersement ? "Envoi en cours…" : "Choisir des fichiers"}
            <input
              type="file"
              accept="image/jpeg,image/png,image/gif,image/webp,video/mp4,video/webm"
              multiple
              disabled={televersement}
              className="sr-only"
              onChange={(event) => {
                const selection = Array.from(event.currentTarget.files ?? []);
                event.currentTarget.value = "";
                if (selection.length) void ajouterFichiers(selection);
              }}
            />
          </label>
        </div>

        {galerie.length > 0 ? (
          <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {galerie.map((element, index) => (
              <li key={element.id} className="relative overflow-hidden border border-border-light bg-black">
                {element.type === "video" ? (
                  <video src={urlMediaAccueil(element.source)} muted controls playsInline className="aspect-video w-full object-contain" />
                ) : (
                  <img src={urlMediaAccueil(element.source)} alt={`Média ${index + 1} de la galerie d'accueil`} className="aspect-video w-full object-contain" />
                )}
                <button
                  type="button"
                  onClick={() => retirerMedia(element.id)}
                  className="absolute right-2 top-2 grid size-9 place-items-center bg-black/75 text-white hover:bg-brand-red focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
                  aria-label={`Retirer le média ${index + 1}`}
                >
                  <span className="material-symbols-outlined" aria-hidden="true">close</span>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 border border-dashed border-border-standard px-4 py-5 text-sm text-text-muted">Aucun média ajouté. Le visuel principal ci-dessus reste utilisé.</p>
        )}
        {erreurTeleversement && <p className="mt-3 text-sm text-red-700" role="alert">{erreurTeleversement}</p>}
      </div>}

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button type="button" onClick={() => void enregistrer()} disabled={!sourceValide} className="btn-premium rounded-xl px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50">
          Enregistrer le média
        </button>
        <button type="button" onClick={() => void reinitialiser()} className="rounded-xl border border-border-standard px-4 py-2 text-sm font-semibold text-text-secondary hover:bg-brand-light">
          Rétablir le visuel d’origine
        </button>
        {statut === "dirty" && <span className="text-xs text-text-muted" role="status">Aperçu local — enregistrez pour publier.</span>}
        {statut === "saved" && <span className="text-xs font-medium text-green-700" role="status">Média enregistré pour le site.</span>}
        {statut === "local" && <span className="text-xs font-medium text-brand-red" role="status">Média conservé dans ce navigateur; l’API n’a pas répondu.</span>}
      </div>
    </section>
  );
}

export default function AdminAppearance() {
  const [settings, setSettings] = useState<ThemeSettings>(getThemeSettings);
  const [statut, setStatut] = useState<"idle" | "dirty" | "saved" | "local">("idle");

  // Les réglages du site arrivent de l'API après le premier rendu : le
  // formulaire doit refléter la valeur serveur dès qu'elle est chargée.
  useEffect(() => {
    const maj = () => setSettings(getThemeSettings());
    window.addEventListener("autoprime:theme-updated", maj);
    return () => window.removeEventListener("autoprime:theme-updated", maj);
  }, []);

  const onCloseModalPreview = () => { /* aperçu hors connexion */ };

  /** Affiche la modale dans l'aperçu admin (hors connexion). */
  const previewModal = React.createElement(VehicleModal, { vehicule: VEHICULE_PREVIEW, onClose: onCloseModalPreview, integre: true });

  /**
   * Applique le choix immédiatement dans CE navigateur. On écrit aussi dans
   * le localStorage : c'est ce qui fait basculer la navbar, le footer et
   * l'accueil (qui lisent ce stockage), pas seulement les variables CSS.
   */
  function update<K extends keyof ThemeSettings>(key: K, value: ThemeSettings[K]) {
    // On repart du stockage (et non du state) : les champs color/select
    // peuvent déclencher plusieurs changements avant le prochain rendu.
    const actuels = getThemeSettings();
    const next = key === "siteLayout"
      ? {
          ...actuels,
          siteLayout: value as SiteLayout,
          navbarStyle: undefined,
          footerStyle: undefined,
          modalStyle: undefined,
        }
      : { ...actuels, [key]: value };
    setSettings(next);
    applyTheme(next);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(next));
      window.dispatchEvent(new Event("autoprime:theme-updated"));
    } catch {
      // stockage indisponible : l'aperçu CSS reste appliqué
    }
    setStatut("dirty");
  }

  async function save() {
    try {
      const actuels = getThemeSettings();
      localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(actuels));
      window.dispatchEvent(new Event("autoprime:theme-updated"));
      const synchronise = await enregistrerParametreSite("theme", actuels);
      setStatut(synchronise ? "saved" : "local");
    } catch {
      setStatut("local");
    }
  }

  function reset() {
    localStorage.removeItem(THEME_STORAGE_KEY);
    void enregistrerParametreSite("theme", null);
    const defaults = getThemeSettings();
    setSettings(defaults);
    applyTheme(defaults);
    window.dispatchEvent(new Event("autoprime:theme-updated"));
    setStatut("idle");
  }

  return (
    <div className="mx-auto max-w-6xl space-y-7">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-brand-red">Personnalisation</p>
          <h1 className="mt-1 text-3xl font-bold text-text-primary">Apparence du site</h1>
          <p className="mt-2 max-w-2xl text-text-secondary">
            L'aperçu s'applique immédiatement dans votre navigateur. Enregistrez
            pour appliquer ces choix à tous les visiteurs du site.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-xl border border-border-standard bg-white px-4 py-2.5 text-sm font-semibold text-text-primary transition-colors hover:bg-brand-light"
          >
            <span className="material-symbols-outlined text-[19px]" aria-hidden="true">open_in_new</span>
            Voir le site
          </Link>
          <button
            type="button"
            onClick={reset}
            className="rounded-xl border border-border-standard bg-white px-4 py-2.5 text-sm font-semibold text-text-secondary transition-colors hover:bg-brand-light"
          >
            Réinitialiser
          </button>
          <button
            type="button"
            onClick={save}
            className="btn-premium rounded-xl px-5 py-2.5 text-sm font-semibold text-white"
          >
            Enregistrer
          </button>
        </div>
      </header>

      {statut === "dirty" && (
        <p role="status" className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-900">
          Modifications visibles dans votre navigateur. Cliquez sur « Enregistrer »
          pour les appliquer à tous les visiteurs.
        </p>
      )}
      {statut === "saved" && (
        <p role="status" className="rounded-xl border border-green-300 bg-green-50 px-4 py-3 text-sm font-medium text-green-800">
          Apparence enregistrée pour tout le site.
        </p>
      )}
      {statut === "local" && (
        <p role="status" className="rounded-xl border border-brand-red/30 bg-brand-red/5 px-4 py-3 text-sm font-medium text-brand-red">
          Le réglage est enregistré dans ce navigateur, mais l'API est injoignable :
          les visiteurs ne verront pas encore le changement.
        </p>
      )}

      <p className="rounded-xl border border-brand-blue/20 bg-brand-blue/5 px-4 py-3 text-sm text-text-secondary">
        Ces réglages modifient le <strong className="text-text-primary">site public</strong> : navbar, pied de page, accueil et fiches véhicules.
        La console d'administration garde sa propre structure. Enregistrez d'abord,
        puis ouvrez <strong className="text-text-primary">« Voir le site »</strong> : le site public
        recharge le thème enregistré côté serveur.
      </p>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(320px,0.85fr)]">
        <div className="space-y-5">
          <section className={card} aria-labelledby="palette-heading">
            <h2 id="palette-heading" className="text-lg font-bold text-text-primary">Palette de couleurs</h2>
            <p className="mt-1 text-sm text-text-secondary">S’applique aux trois compositions : c’est la couleur de vos véhicules, pas leur mise en page.</p>
            <p className="mt-1 text-sm text-text-secondary">Choisissez une identité adaptée à votre concession.</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {Object.entries(colorThemes).map(([key, palette]) => (
                <button key={key} type="button" onClick={() => update("color", key as ThemeSettings["color"])} aria-pressed={settings.color === key} className={`flex items-center gap-3 rounded-xl border p-3 text-left transition-colors ${settings.color === key ? "border-brand-red bg-brand-light" : "border-border-light hover:border-brand-red/50"}`}>
                  <span className="flex h-10 w-12 overflow-hidden rounded-lg" aria-hidden="true"><i className="flex-1" style={{ background: palette.primary }} /><i className="flex-1" style={{ background: palette.secondary }} /></span>
                  <span className="font-semibold text-text-primary">{colorLabels[key as keyof typeof colorThemes]}</span>
                  {settings.color === key && <span className="material-symbols-outlined ml-auto text-brand-red" aria-hidden="true">check_circle</span>}
                </button>
              ))}
            </div>
            <label className="mt-4 block text-sm font-medium text-text-primary">Couleur principale personnalisée
              <input type="color" value={settings.customPrimary ?? colorThemes[settings.color].primary} onChange={(event) => update("customPrimary", event.target.value)} className="mt-2 block h-11 w-full cursor-pointer rounded-lg border border-border-light bg-white p-1" />
            </label>
          </section>

          <section className={card} aria-labelledby="type-heading">
            <h2 id="type-heading" className="text-lg font-bold text-text-primary">Typographie</h2>
            <p className="mt-1 text-sm text-text-secondary">Réglage du texte courant. La composition « Catalogue » impose sa propre police de titres.</p>
            <label className="mt-3 block text-sm font-medium text-text-primary">Style du texte
              <select value={settings.typography} onChange={(event) => update("typography", event.target.value as ThemeSettings["typography"])} className={field}>
                {Object.keys(typographyPresets).map((key) => <option key={key} value={key}>{typeLabels[key as keyof typeof typographyPresets]} — {typographyPresets[key as keyof typeof typographyPresets].heading} / {typographyPresets[key as keyof typeof typographyPresets].body}</option>)}
              </select>
            </label>
          </section>

          <section className={card} aria-labelledby="site-layout-heading">
            <h2 id="site-layout-heading" className="text-lg font-bold text-text-primary">Composition du site</h2>
            <p className="mt-1 text-sm text-text-secondary">Change la barre de navigation, le pied de page et la page d’accueil : trois identités visuelles complètes, pas trois variantes de couleur.</p>
            <div className="mt-4 space-y-3">
              {Object.entries(siteLayouts).map(([key, preset]) => <button key={key} type="button" onClick={() => update("siteLayout", key as SiteLayout)} aria-pressed={settings.siteLayout === key} className={`block w-full rounded-xl border p-4 text-left transition-colors ${settings.siteLayout === key ? "border-brand-red bg-brand-light" : "border-border-light hover:border-brand-red/50"}`}><span className="flex items-center justify-between font-semibold text-text-primary">{siteLayouts[key as SiteLayout].label}{settings.siteLayout === key && <span className="material-symbols-outlined text-brand-red" aria-hidden="true">check_circle</span>}</span><span className="mt-1 block text-sm text-text-secondary">{preset.description}</span></button>)}
            </div>
          </section>

          <EntetesEditor />
          <AccueilMediaEditor siteLayout={settings.siteLayout} />

          <section className={card} aria-labelledby="navbar-heading">
            <h2 id="navbar-heading" className="text-lg font-bold text-text-primary">Barre de navigation</h2>
            <p className="mt-1 text-sm text-text-secondary">La composition choisie s’applique par défaut à toute la navigation. Vous pouvez imposer ici un autre style si vous le souhaitez.</p>
            <div className="mt-3 grid gap-2" role="radiogroup" aria-label="Style de la navbar">
              {navbarOptions.map((option) => (
                <label key={option.key} className={`flex items-center gap-3 rounded-xl border px-4 py-2 text-sm font-semibold transition-colors ${(settings.navbarStyle ?? "suivre") === option.key ? "border-brand-red bg-brand-light" : "border-border-light text-text-secondary hover:border-brand-red/50"}`}>
                  <input
                    type="radio"
                    name="navbar-style"
                    value={option.key}
                    checked={(settings.navbarStyle ?? "suivre") === option.key}
                    onChange={(event) => update("navbarStyle", event.target.value === "suivre" ? undefined : (event.target.value as ThemeSettings["navbarStyle"]))}
                    className="hidden"
                  />
                  <span>
                    <strong>{option.label}</strong>
                    <span className="text-xs text-text-secondary">{option.description}</span>
                  </span>
                </label>
              ))}
              <div className="border-t pt-3 mt-3"></div>
            </div>
            <p className="mt-4 text-xs text-text-muted">Changer la composition du site rétablit « Suivre la composition » pour la navbar, le pied de page et la modale. Vous pouvez ensuite choisir un style distinct ici.</p>
          </section>

          <section className={card} aria-labelledby="footer-heading">
            <h2 id="footer-heading" className="text-lg font-bold text-text-primary">Pied de page</h2>
            <p className="mt-1 text-sm text-text-secondary">Choisissez le style du pied de page (dépasse le choix de la composition du site).</p>
            <div className="mt-3 grid gap-2" role="radiogroup" aria-label="Style du pied de page">
              {footerOptions.map((option) => (
                <label key={option.key} className={`flex items-center gap-3 rounded-xl border px-4 py-2 text-sm font-semibold transition-colors ${(settings.footerStyle ?? "suivre") === option.key ? "border-brand-red bg-brand-light" : "border-border-light text-text-secondary hover:border-brand-red/50"}`}>
                  <input
                    type="radio"
                    name="footer-style"
                    value={option.key}
                    checked={(settings.footerStyle ?? "suivre") === option.key}
                    onChange={(event) => update("footerStyle", event.target.value === "suivre" ? undefined : (event.target.value as ThemeSettings["footerStyle"]))}
                    className="hidden"
                  />
                  <span>
                    <strong>{option.label}</strong>
                    <span className="text-xs text-text-secondary">{option.description}</span>
                  </span>
                </label>
              ))}
              <div className="border-t pt-3 mt-3"></div>
            </div>
            <p className="mt-4 text-xs text-text-muted">L'option « Suivre la composition » laisse le pied de page changer avec la composition du site ; les trois autres imposent un style fixe, interchangeable avec n'importe quelle composition.</p>
          </section>

          <section className={card} aria-labelledby="layout-heading">
            <h2 id="layout-heading" className="text-lg font-bold text-text-primary">Mise en page</h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              {Object.keys(layoutPresets).map((key) => <button type="button" key={key} onClick={() => update("layout", key as ThemeSettings["layout"])} aria-pressed={settings.layout === key} className={`rounded-xl border p-3 text-sm font-semibold ${settings.layout === key ? "border-brand-red bg-brand-light text-brand-red" : "border-border-light text-text-secondary hover:border-brand-red/50"}`}>{layoutLabels[key as keyof typeof layoutPresets]}</button>)}
            </div>
            <label className="mt-5 block text-sm font-medium text-text-primary">Forme des composants
              <select value={settings.radius} onChange={(event) => update("radius", event.target.value as ThemeSettings["radius"])} className={field}>
                <option value="rounded">Arrondie</option><option value="soft">Légèrement arrondie</option><option value="sharp">Angulaire</option>
              </select>
            </label>
          </section>
        </div>

        <aside className="space-y-5 lg:sticky lg:top-6 lg:self-start">
          <section className={card} aria-live="polite">
            <div className="flex items-center justify-between"><h2 className="text-lg font-bold text-text-primary">Aperçu de la modale</h2><span className="text-xs text-text-muted">Temps réel</span></div>
            <div className="relative mt-3 h-[520px] overflow-hidden rounded-xl border border-border-light bg-white">
              <div className="flex items-center justify-between px-3 py-2 border-b border-border-light bg-text-secondary/5 text-xs font-semibold text-text-secondary">
                <span>Aperçu — véhicule de démonstration</span>
                <span className="text-text-muted">
                  {settings.modalStyle === undefined
                    ? `Suit la composition « ${siteLayouts[settings.siteLayout].label} »`
                    : modalLabels[settings.modalStyle]}
                </span>
              </div>
              {previewModal}
            </div>
            <p className="mt-3 text-xs text-text-muted">Aperçu en direct de la modale de détail. Les volets ne peuvent pas être fermés dans cet aperçu.</p>
          </section>
        </aside>
      </div>
    </div>
  );
}
