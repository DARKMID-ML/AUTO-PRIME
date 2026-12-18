import { useMemo, useState } from "react";
import {
  useAdminVehicules,
  type ChoixReseaux,
  type ResultatPublicationVehicule,
} from "@/hooks/useAdminVehicules";
import type { Vehicule } from "@/types/vehicule";

// Valeurs possibles (alignées sur les données du front)
const STATUTS = ["Disponible", "Réservé", "Vendu", "Nouveau"];
const SERVICES = ["Vente", "Location"];
const CARBURANTS = ["Essence", "Diesel", "Hybride", "Électrique"];

/** Véhicule vide pour le formulaire de création. */
const vehiculeVide: Omit<Vehicule, "id"> = {
  marque: "",
  model: "",
  annee: new Date().getFullYear(),
  type: "Berline",
  prix: "",
  image: "",
  description: "",
  statut: "Disponible",
  service: "Vente",
  km: "",
  consomation: "",
  transmission: "Automatique",
  places: "5 places",
  climatisation: "Oui",
  atouts: "",
  peinture: "",
  interieur: "",
  category: "",
  carburant: "Essence",
  localisation: "Bamako",
  photos: [],
};

/** Badge coloré selon le statut (même logique que VehicleCard). */
function BadgeStatut({ statut }: { statut: string }) {
  const couleur =
    statut === "Disponible"
      ? "bg-green-500"
      : statut === "Réservé"
        ? "bg-orange-500"
        : statut === "Vendu"
          ? "bg-red-500"
          : "bg-brand-red";
  return (
    <span className={`text-white text-xs px-2.5 py-1 rounded-full ${couleur}`}>{statut}</span>
  );
}

/** Pastilles Facebook / Marketplace affichées quand la fiche est publiée. */
function BadgesReseaux({ v }: { v: Vehicule }) {
  const facebook = Boolean(v.publieFacebookLe);
  const marketplace = Boolean(v.publieMarketplaceLe);
  if (!facebook && !marketplace) return null;
  return (
    <div className="flex flex-wrap items-center gap-1 mt-1">
      {facebook && (
        <span
          title={`Publié sur Facebook le ${dateLisible(v.publieFacebookLe)}`}
          className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded bg-[#1877F2]/10 text-[#1877F2]"
        >
          <span className="material-symbols-outlined" style={{ fontSize: "12px" }}>thumb_up</span>
          Facebook
        </span>
      )}
      {marketplace && (
        <span
          title={`Annonce Marketplace préparée le ${dateLisible(v.publieMarketplaceLe)}`}
          className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded bg-brand-blue/10 text-brand-blue"
        >
          <span className="material-symbols-outlined" style={{ fontSize: "12px" }}>storefront</span>
          Marketplace
        </span>
      )}
    </div>
  );
}

/** Champ de formulaire générique. */function Champ({
  label,
  children,
  large = false,
}: {
  label: string;
  children: React.ReactNode;
  large?: boolean;
}) {
  return (
    <label className={`block ${large ? "sm:col-span-2" : ""}`}>
      <span className="block text-sm font-medium text-text-primary mb-1">{label}</span>
      {children}
    </label>
  );
}

const inputCls =
  "w-full rounded-lg border border-border-standard bg-white px-3 py-2 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-red/40 focus:border-brand-red transition-colors";

/** Choix par défaut : rien n'est publié sans une action explicite. */
const choixReseauxVide: ChoixReseaux = { facebook: false, marketplace: false };

/** Date lisible « 12/03/2026 à 14:05 » depuis un ISO renvoyé par l'API. */
function dateLisible(iso: string | null | undefined): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" });
}

/**
 * Panneau affiché après un enregistrement : état de la publication Facebook
 * et annonce Marketplace prête à coller (Meta n'a pas d'API de dépôt).
 */
function PanneauPublication({
  nom,
  resultat,
  onFermer,
}: {
  nom: string;
  resultat: ResultatPublicationVehicule;
  onFermer: () => void;
}) {
  const [copie, setCopie] = useState(false);
  const { facebook, marketplace } = resultat;

  async function copier() {
    try {
      await navigator.clipboard.writeText(marketplace.texte);
      setCopie(true);
      window.setTimeout(() => setCopie(false), 2500);
    } catch {
      setCopie(false);
      window.alert("Copie impossible : sélectionnez le texte puis Ctrl+C.");
    }
  }

  return (
    <div className="bg-white rounded-2xl shadow-card p-4 sm:p-5 border-l-4 border-brand-red space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-bold text-text-primary">« {nom} » enregistré</p>
          <p className="text-sm text-text-secondary">Résultat de la publication sur les réseaux.</p>
        </div>
        <button
          type="button"
          onClick={onFermer}
          className="w-8 h-8 rounded-full hover:bg-brand-light flex items-center justify-center text-text-muted"
          aria-label="Fermer le panneau"
        >
          <span className="material-symbols-outlined text-lg">close</span>
        </button>
      </div>

      {facebook.demande && (
        <div
          className={`rounded-xl px-4 py-3 text-sm font-medium flex items-start gap-2 ${
            facebook.succes
              ? "bg-green-50 text-green-800 border border-green-200"
              : "bg-red-50 text-brand-red border border-brand-red/30"
          }`}
        >
          <span className="material-symbols-outlined text-lg">
            {facebook.succes ? "check_circle" : "error"}
          </span>
          <span>
            {facebook.succes
              ? "Publié sur la Page Facebook."
              : `Facebook : ${facebook.erreur ?? "publication refusée."}`}
          </span>
        </div>
      )}

      {marketplace.demande && (
        <div className="rounded-xl border border-border-light bg-brand-surface/60 p-4 space-y-3">
          <div className="flex items-start gap-2">
            <span className="material-symbols-outlined text-brand-blue text-lg">storefront</span>
            <div>
              <p className="text-sm font-semibold text-text-primary">Annonce Marketplace prête</p>
              <p className="text-xs text-text-secondary">
                Meta n'autorise pas la publication automatique sur Marketplace : le texte et les
                photos sont prêts, il reste à coller dans le formulaire.
              </p>
            </div>
          </div>
          <textarea
            readOnly
            rows={6}
            value={marketplace.texte}
            className="w-full rounded-lg border border-border-standard bg-white px-3 py-2 text-xs text-text-primary font-mono"
            aria-label="Texte de l'annonce Marketplace"
          />
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={copier}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-brand-blue text-white text-sm font-semibold hover:opacity-90 transition-opacity"
            >
              <span className="material-symbols-outlined text-lg">
                {copie ? "check" : "content_copy"}
              </span>
              {copie ? "Texte copié" : "Copier le texte"}
            </button>
            <a
              href={marketplace.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-border-standard text-sm font-semibold text-text-primary hover:bg-brand-light transition-colors"
            >
              <span className="material-symbols-outlined text-lg">open_in_new</span>
              Ouvrir Marketplace
            </a>
          </div>
          {marketplace.images.length > 0 && (
            <div>
              <p className="text-xs text-text-muted mb-1">Photos à joindre :</p>
              <div className="flex flex-wrap gap-2">
                {marketplace.images.map((url) => (
                  <a
                    key={url}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Ouvrir la photo"
                  >
                    <img
                      src={url}
                      alt=""
                      className="w-16 h-12 object-cover rounded-lg border border-border-light"
                    />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function AdminVehicules() {
  const { vehicules, enLigne, erreur, creer, modifier, supprimer, publier } = useAdminVehicules();
  const [recherche, setRecherche] = useState("");
  const [filtreService, setFiltreService] = useState("");
  const [formulaireOuvert, setFormulaireOuvert] = useState(false);
  const [enEdition, setEnEdition] = useState<Vehicule | null>(null);
  const [brouillon, setBrouillon] = useState<Omit<Vehicule, "id">>(vehiculeVide);
  const [reseaux, setReseaux] = useState<ChoixReseaux>(choixReseauxVide);
  const [publication, setPublication] = useState<
    | { nom: string; resultat: ResultatPublicationVehicule }
    | { nom: string; erreur: string }
    | null
  >(null);
  const [enPublication, setEnPublication] = useState(false);

  // Liste filtrée
  const affichees = useMemo(() => {
    const q = recherche.trim().toLowerCase();
    return vehicules.filter((v) => {
      const correspondRecherche =
        q === "" ||
        `${v.marque} ${v.model}`.toLowerCase().includes(q) ||
        v.localisation.toLowerCase().includes(q);
      const correspondService = filtreService === "" || v.service === filtreService;
      return correspondRecherche && correspondService;
    });
  }, [vehicules, recherche, filtreService]);

  // Ouverture du formulaire (création ou édition)
  function ouvrirCreation() {
    setEnEdition(null);
    setBrouillon(vehiculeVide);
    setReseaux(choixReseauxVide);
    setFormulaireOuvert(true);
  }

  function ouvrirEdition(v: Vehicule) {
    setEnEdition(v);
    const { id, ...sansId } = v;
    void id;
    setBrouillon(sansId);
    setReseaux(choixReseauxVide);
    setFormulaireOuvert(true);
  }

  /** Enregistre puis publie sur les réseaux choisis (Facebook / Marketplace). */
  async function enregistrer(e: React.FormEvent) {
    e.preventDefault();
    const choix = reseaux;
    setFormulaireOuvert(false);
    const enregistre = enEdition
      ? await modifier(enEdition.id, brouillon)
      : await creer(brouillon);
    if (!enregistre) return;
    const nom = `${enregistre.marque} ${enregistre.model}`.trim();
    if (!choix.facebook && !choix.marketplace) {
      setPublication(null);
      return;
    }
    setEnPublication(true);
    const resultat = await publier(enregistre.id, choix);
    setEnPublication(false);
    setPublication(
      resultat.ok
        ? { nom, resultat: resultat.resultat }
        : { nom, erreur: resultat.message },
    );
  }

  /** Republie une fiche existante (bouton « Partager » du tableau). */
  async function publierDepuisListe(v: Vehicule) {
    const nom = `${v.marque} ${v.model}`.trim();
    if (
      !window.confirm(
        `Publier « ${nom} » sur la Page Facebook et préparer l'annonce Marketplace ?`,
      )
    ) {
      return;
    }
    setEnPublication(true);
    const resultat = await publier(v.id, { facebook: true, marketplace: true });
    setEnPublication(false);
    setPublication(
      resultat.ok
        ? { nom, resultat: resultat.resultat }
        : { nom, erreur: resultat.message },
    );
  }

  async function supprimerVehicule(v: Vehicule) {
    if (window.confirm(`Supprimer ${v.marque} ${v.model} ? Cette action est définitive.`)) {
      await supprimer(v.id);
    }
  }


  return (
    <div className="space-y-6">
      {/* Titre + action */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-text-primary">Véhicules</h1>
          <p className="text-text-secondary mt-1 flex items-center gap-2">
            {affichees.length} véhicule(s) affiché(s)
            <span
              className={`inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full ${
                enLigne ? "bg-green-100 text-green-700" : "bg-orange-100 text-orange-700"
              }`}
              title={
                enLigne
                  ? "Les modifications sont enregistrées sur le serveur"
                  : "Serveur injoignable — aucune modification enregistrée"
              }
            >
              <span className={`w-1.5 h-1.5 rounded-full ${enLigne ? "bg-green-600" : "bg-orange-600"}`} aria-hidden="true" />
              {enLigne ? "Serveur" : "Hors ligne"}
            </span>
          </p>
        </div>
        <button
          type="button"
          onClick={ouvrirCreation}
          className="inline-flex items-center gap-2 bg-brand-red text-white font-semibold px-5 py-2.5 rounded-xl hover:bg-brand-red-dark transition-colors"
        >
          <span className="material-symbols-outlined text-xl">add</span>
          Ajouter un véhicule
        </button>
      </div>

      {erreur && (
        <p
          role="alert"
          className="bg-red-50 border border-brand-red/30 text-brand-red text-sm font-medium rounded-xl px-4 py-3"
        >
          {erreur}
        </p>
      )}

      {enPublication && (
        <p className="text-sm text-text-secondary flex items-center gap-2">
          <span className="material-symbols-outlined text-lg animate-spin">progress_activity</span>
          Publication en cours…
        </p>
      )}

      {publication && "erreur" in publication && (
        <div className="bg-red-50 border border-brand-red/30 rounded-xl px-4 py-3 text-sm text-brand-red font-medium flex items-start justify-between gap-3">
          <span>« {publication.nom} » : {publication.erreur}</span>
          <button
            type="button"
            onClick={() => setPublication(null)}
            className="text-brand-red/70 hover:text-brand-red"
            aria-label="Fermer"
          >
            <span className="material-symbols-outlined text-lg">close</span>
          </button>
        </div>
      )}

      {publication && "resultat" in publication && (
        <PanneauPublication
          nom={publication.nom}
          resultat={publication.resultat}
          onFermer={() => setPublication(null)}
        />
      )}

      {/* Barre de filtres */}
      <div className="bg-white rounded-2xl shadow-card p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-text-muted">
            search
          </span>
          <input
            type="search"
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
            placeholder="Rechercher par marque, modèle ou ville…"
            className={`${inputCls} pl-10`}
            aria-label="Rechercher un véhicule"
          />
        </div>
        <select
          value={filtreService}
          onChange={(e) => setFiltreService(e.target.value)}
          className={`${inputCls} sm:w-48`}
          aria-label="Filtrer par service"
        >
          <option value="">Tous les services</option>
          {SERVICES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {/* Tableau (desktop) + cartes (mobile) */}
      <div className="bg-white rounded-2xl shadow-card overflow-hidden">
        {/* Desktop */}
        <table className="hidden md:table w-full text-sm">
          <thead className="bg-brand-surface text-text-secondary text-left">
            <tr>
              <th className="px-4 py-3 font-semibold">Véhicule</th>
              <th className="px-4 py-3 font-semibold">Année</th>
              <th className="px-4 py-3 font-semibold">Service</th>
              <th className="px-4 py-3 font-semibold">Prix</th>
              <th className="px-4 py-3 font-semibold">Statut</th>
              <th className="px-4 py-3 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-light">
            {affichees.map((v) => (
              <tr key={v.id} className="hover:bg-brand-light/60 transition-colors">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={v.image}
                      alt={`${v.marque} ${v.model}`}
                      className="w-14 h-10 object-cover rounded-lg border border-border-light"
                      loading="lazy"
                    />
                    <div>
                      <p className="font-semibold text-text-primary">
                        {v.marque} {v.model}
                      </p>
                      <p className="text-xs text-text-muted">{v.localisation}</p>
                      <BadgesReseaux v={v} />
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-text-secondary">{v.annee}</td>
                <td className="px-4 py-3 text-text-secondary">{v.service}</td>
                <td className="px-4 py-3 font-semibold text-text-primary">{v.prix}</td>
                <td className="px-4 py-3">
                  <BadgeStatut statut={v.statut} />
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-1">
                    <button
                      type="button"
                      onClick={() => ouvrirEdition(v)}
                      className="w-9 h-9 rounded-lg text-text-secondary hover:bg-brand-blue/10 hover:text-brand-blue flex items-center justify-center"
                      aria-label={`Modifier ${v.marque} ${v.model}`}
                    >
                      <span className="material-symbols-outlined text-lg">edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => publierDepuisListe(v)}
                      className="w-9 h-9 rounded-lg text-text-secondary hover:bg-brand-blue/10 hover:text-brand-blue flex items-center justify-center"
                      aria-label={`Publier ${v.marque} ${v.model} sur Facebook et Marketplace`}
                      title="Publier sur Facebook / Marketplace"
                    >
                      <span className="material-symbols-outlined text-lg">share</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => supprimerVehicule(v)}
                      className="w-9 h-9 rounded-lg text-text-secondary hover:bg-brand-red/10 hover:text-brand-red flex items-center justify-center"
                      aria-label={`Supprimer ${v.marque} ${v.model}`}
                    >
                      <span className="material-symbols-outlined text-lg">delete</span>
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Mobile */}
        <ul className="md:hidden divide-y divide-border-light">
          {affichees.map((v) => (
            <li key={v.id} className="p-4 flex items-center gap-3">
              <img
                src={v.image}
                alt={`${v.marque} ${v.model}`}
                className="w-16 h-12 object-cover rounded-lg border border-border-light"
                loading="lazy"
              />
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-text-primary truncate">
                  {v.marque} {v.model}
                </p>
                <p className="text-xs text-text-muted">
                  {v.annee} · {v.prix}
                </p>
                <div className="mt-1">
                  <BadgeStatut statut={v.statut} />
                </div>
                <BadgesReseaux v={v} />
              </div>
              <div className="flex flex-col gap-1">
                <button
                  type="button"
                  onClick={() => publierDepuisListe(v)}
                  disabled={enPublication}
                  className="w-9 h-9 rounded-lg text-brand-blue hover:bg-brand-blue/10 flex items-center justify-center"
                  aria-label={`Publier ${v.marque} ${v.model} sur Facebook et Marketplace`}
                >
                  <span className="material-symbols-outlined text-lg">share</span>
                </button>
                <button
                  type="button"
                  onClick={() => ouvrirEdition(v)}
                  className="w-9 h-9 rounded-lg text-brand-blue hover:bg-brand-blue/10 flex items-center justify-center"
                  aria-label={`Modifier ${v.marque} ${v.model}`}
                >
                  <span className="material-symbols-outlined text-lg">edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => supprimerVehicule(v)}
                  className="w-9 h-9 rounded-lg text-brand-red hover:bg-brand-red/10 flex items-center justify-center"
                  aria-label={`Supprimer ${v.marque} ${v.model}`}
                >
                  <span className="material-symbols-outlined text-lg">delete</span>
                </button>
              </div>
            </li>
          ))}
        </ul>

        {/* État vide */}
        {affichees.length === 0 && (
          <div className="p-10 text-center">
            <span className="material-symbols-outlined text-text-muted" style={{ fontSize: "48px" }}>
              search_off
            </span>
            <p className="mt-3 font-semibold text-text-primary">
              Aucun véhicule ne correspond à vos critères
            </p>
            <button
              type="button"
              onClick={() => {
                setRecherche("");
                setFiltreService("");
              }}
              className="mt-3 text-sm font-semibold text-brand-red hover:underline"
            >
              Réinitialiser les filtres
            </button>
          </div>
        )}
      </div>

      {/* ===== Modal formulaire (création / édition) ===== */}
      {formulaireOuvert && (
        <div
          className="fixed inset-0 z-[70] bg-black/60 flex items-center justify-center p-4"
          onClick={() => setFormulaireOuvert(false)}
          role="dialog"
          aria-modal="true"
          aria-label={enEdition ? "Modifier le véhicule" : "Ajouter un véhicule"}
        >
          <form
            onSubmit={enregistrer}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl shadow-modal w-full max-w-2xl max-h-[90vh] overflow-y-auto animate-scale-in"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-border-light sticky top-0 bg-white">
              <h2 className="font-bold text-text-primary">
                {enEdition ? "Modifier le véhicule" : "Ajouter un véhicule"}
              </h2>
              <button
                type="button"
                onClick={() => setFormulaireOuvert(false)}
                className="w-9 h-9 rounded-full hover:bg-brand-light flex items-center justify-center text-text-primary"
                aria-label="Fermer"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Champ label="Marque *">
                <input
                  required
                  className={inputCls}
                  value={brouillon.marque}
                  onChange={(e) => setBrouillon({ ...brouillon, marque: e.target.value })}
                  placeholder="Toyota"
                />
              </Champ>
              <Champ label="Modèle *">
                <input
                  required
                  className={inputCls}
                  value={brouillon.model}
                  onChange={(e) => setBrouillon({ ...brouillon, model: e.target.value })}
                  placeholder="Land Cruiser"
                />
              </Champ>
              <Champ label="Année *">
                <input
                  required
                  type="number"
                  min={1980}
                  max={2100}
                  className={inputCls}
                  value={brouillon.annee}
                  onChange={(e) => setBrouillon({ ...brouillon, annee: Number(e.target.value) })}
                />
              </Champ>
              <Champ label="Prix *">
                <input
                  required
                  className={inputCls}
                  value={brouillon.prix}
                  onChange={(e) => setBrouillon({ ...brouillon, prix: e.target.value })}
                  placeholder="65 000 €"
                />
              </Champ>
              <Champ label="Service">
                <select
                  className={inputCls}
                  value={brouillon.service}
                  onChange={(e) => setBrouillon({ ...brouillon, service: e.target.value })}
                >
                  {SERVICES.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </Champ>
              <Champ label="Statut">
                <select
                  className={inputCls}
                  value={brouillon.statut}
                  onChange={(e) => setBrouillon({ ...brouillon, statut: e.target.value })}
                >
                  {STATUTS.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </Champ>
              <Champ label="Type de véhicule">
                <input
                  className={inputCls}
                  value={brouillon.type}
                  onChange={(e) => setBrouillon({ ...brouillon, type: e.target.value })}
                  placeholder="SUV"
                />
              </Champ>
              <Champ label="Catégorie">
                <input
                  className={inputCls}
                  value={brouillon.category}
                  onChange={(e) => setBrouillon({ ...brouillon, category: e.target.value })}
                  placeholder="4x4"
                />
              </Champ>
              <Champ label="Carburant">
                <select
                  className={inputCls}
                  value={brouillon.carburant}
                  onChange={(e) => setBrouillon({ ...brouillon, carburant: e.target.value })}
                >
                  {CARBURANTS.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </Champ>
              <Champ label="Transmission">
                <select
                  className={inputCls}
                  value={brouillon.transmission}
                  onChange={(e) => setBrouillon({ ...brouillon, transmission: e.target.value })}
                >
                  <option>Automatique</option>
                  <option>Manuelle</option>
                </select>
              </Champ>
              <Champ label="Kilométrage">
                <input
                  className={inputCls}
                  value={brouillon.km}
                  onChange={(e) => setBrouillon({ ...brouillon, km: e.target.value })}
                  placeholder="15 000 km"
                />
              </Champ>
              <Champ label="Consommation">
                <input
                  className={inputCls}
                  value={brouillon.consomation}
                  onChange={(e) => setBrouillon({ ...brouillon, consomation: e.target.value })}
                  placeholder="12 L/100 km"
                />
              </Champ>
              <Champ label="Places">
                <input
                  className={inputCls}
                  value={brouillon.places}
                  onChange={(e) => setBrouillon({ ...brouillon, places: e.target.value })}
                  placeholder="7 places"
                />
              </Champ>
              <Champ label="Climatisation">
                <select
                  className={inputCls}
                  value={brouillon.climatisation}
                  onChange={(e) => setBrouillon({ ...brouillon, climatisation: e.target.value })}
                >
                  <option>Oui</option>
                  <option>Non</option>
                </select>
              </Champ>
              <Champ label="Localisation">
                <input
                  className={inputCls}
                  value={brouillon.localisation}
                  onChange={(e) => setBrouillon({ ...brouillon, localisation: e.target.value })}
                  placeholder="Bamako"
                />
              </Champ>
              <Champ label="Couleur extérieure">
                <input
                  className={inputCls}
                  value={brouillon.peinture}
                  onChange={(e) => setBrouillon({ ...brouillon, peinture: e.target.value })}
                  placeholder="Blanc perle"
                />
              </Champ>
              <Champ label="Couleur intérieure">
                <input
                  className={inputCls}
                  value={brouillon.interieur}
                  onChange={(e) => setBrouillon({ ...brouillon, interieur: e.target.value })}
                  placeholder="Cuir beige"
                />
              </Champ>
              <Champ label="URL de l'image" large>
                <input
                  type="url"
                  className={inputCls}
                  value={brouillon.image}
                  onChange={(e) => setBrouillon({ ...brouillon, image: e.target.value })}
                  placeholder="https://…"
                />
              </Champ>
              <Champ label="Galerie de photos (URLs séparées par des virgules)" large>
                <input
                  className={inputCls}
                  value={(brouillon.photos ?? []).join(", ")}
                  onChange={(e) =>
                    setBrouillon({
                      ...brouillon,
                      photos: e.target.value
                        .split(",")
                        .map((p) => p.trim())
                        .filter(Boolean),
                    })
                  }
                  placeholder="/images/vehicules/vue-interieur.jpg, /images/vehicules/vue-arriere.jpg"
                />
              </Champ>
              <Champ label="Description" large>
                <textarea
                  rows={3}
                  className={inputCls}
                  value={brouillon.description}
                  onChange={(e) => setBrouillon({ ...brouillon, description: e.target.value })}
                />
              </Champ>
              <Champ label="Atouts (séparés par des virgules)" large>
                <input
                  className={inputCls}
                  value={brouillon.atouts}
                  onChange={(e) => setBrouillon({ ...brouillon, atouts: e.target.value })}
                  placeholder="4x4 permanent, Caméra 360°, Toit ouvrant"
                />
              </Champ>

              {/* Publication réseaux sociaux */}
              <div className="sm:col-span-2 rounded-xl border border-border-light bg-brand-surface/60 p-4">
                <p className="text-sm font-semibold text-text-primary flex items-center gap-2">
                  <span className="material-symbols-outlined text-lg text-brand-blue">share</span>
                  Publier aussi sur
                </p>
                <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <label className="flex items-start gap-2.5 rounded-lg bg-white border border-border-light px-3 py-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      className="mt-0.5 accent-[#1877F2]"
                      checked={reseaux.facebook}
                      onChange={(e) => setReseaux({ ...reseaux, facebook: e.target.checked })}
                    />
                    <span>
                      <span className="block text-sm font-medium text-text-primary">Page Facebook</span>
                      <span className="block text-xs text-text-muted">Publication automatique</span>
                    </span>
                  </label>
                  <label className="flex items-start gap-2.5 rounded-lg bg-white border border-border-light px-3 py-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      className="mt-0.5 accent-[#1877F2]"
                      checked={reseaux.marketplace}
                      onChange={(e) => setReseaux({ ...reseaux, marketplace: e.target.checked })}
                    />
                    <span>
                      <span className="block text-sm font-medium text-text-primary">Marketplace</span>
                      <span className="block text-xs text-text-muted">Annonce prête à coller</span>
                    </span>
                  </label>
                </div>
                <p className="mt-2 text-xs text-text-muted">
                  Marketplace : Meta n'ouvre pas la publication automatique. Le texte et les photos
                  sont préparés, il reste un clic à faire dans le formulaire officiel.
                </p>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-border-light flex justify-end gap-3 sticky bottom-0 bg-white">
              <button
                type="button"
                onClick={() => setFormulaireOuvert(false)}
                className="px-5 py-2.5 rounded-xl border border-border-standard font-semibold text-text-secondary hover:bg-brand-light transition-colors"
              >
                Annuler
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-brand-red text-white font-semibold hover:bg-brand-red-dark transition-colors"
              >
                {reseaux.facebook || reseaux.marketplace
                  ? enEdition
                    ? "Enregistrer et publier"
                    : "Créer et publier"
                  : enEdition
                    ? "Enregistrer"
                    : "Créer"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
