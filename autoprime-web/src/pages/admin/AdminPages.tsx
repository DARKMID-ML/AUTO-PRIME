import { useState, type FormEvent } from "react"
import { Link } from "react-router-dom"
import { useAdminServices } from "@/config/contenu"
import { cheminPageService } from "@/config/servicePages"
import ServicePageEditor from "@/pages/admin/ServicePageEditor"
import MediaFilePicker from "@/pages/admin/MediaFilePicker"
import { PAGES_SITE, resetPages, setPage, usePages, type ClePage } from "@/config/pages"
import { enregistrerPagesPersonnalisees, imagePageValide, normaliserSlugPage, slugPageValide, usePagesPersonnalisees } from "@/config/pagesPersonnalisees"
import { SITE } from "@/config/site"
import type { PagePersonnalisee } from "@/types/admin"

const ICONES: Record<ClePage, string> = {
  vente: "directions_car",
  location: "car_rental",
  transit: "local_shipping",
  services: "handyman",
  "mes-demandes": "assignment",
}

const pageVide = (): PagePersonnalisee => ({
  id: "",
  slug: "",
  titre: "",
  surtitre: "",
  chapeau: "",
  imageUrl: "",
  publiee: false,
  afficherDansMenu: true,
  pageLayout: "standard",
  sections: [],
})

function nouvelIdPage(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
}

/**
 * Pages du site — écran réservé au compte technique `dev`.
 *
 * Chaque client n'active que les activités qu'il propose. Les liens des pages
 * désactivées disparaissent de la navbar et du pied de page ; une URL directe
 * vers une page désactivée renvoie vers l'accueil.
 */
export default function AdminPages({ compact = false }: { compact?: boolean }) {
  const pages = usePages()
  const pagesPersonnalisees = usePagesPersonnalisees()
  const services = useAdminServices()
  const actives = PAGES_SITE.filter((page) => pages[page.cle])
  const aucuneDesactivee = actives.length === PAGES_SITE.length
  const [editeurOuvert, setEditeurOuvert] = useState(false)
  const [pageEnEdition, setPageEnEdition] = useState<PagePersonnalisee | null>(null)
  const [brouillon, setBrouillon] = useState<PagePersonnalisee>(pageVide)
  const [erreurPage, setErreurPage] = useState("")
  const [enregistrementEnCours, setEnregistrementEnCours] = useState(false)

  function ouvrirCreation() {
    setPageEnEdition(null)
    setBrouillon(pageVide())
    setErreurPage("")
    setEditeurOuvert(true)
  }

  function ouvrirEdition(page: PagePersonnalisee) {
    setPageEnEdition(page)
    setBrouillon({ ...page, sections: [...page.sections] })
    setErreurPage("")
    setEditeurOuvert(true)
  }

  async function enregistrerPage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const slug = normaliserSlugPage(brouillon.slug)
    if (!brouillon.titre.trim()) {
      setErreurPage("Ajoute un titre pour cette page.")
      return
    }
    if (!slugPageValide(slug)) {
      setErreurPage("L’adresse doit contenir des lettres minuscules, des chiffres et des tirets.")
      return
    }
    if (pagesPersonnalisees.some((page) => page.slug === slug && page.id !== pageEnEdition?.id)) {
      setErreurPage("Cette adresse est déjà utilisée par une autre page.")
      return
    }
    if (brouillon.imageUrl.trim() && !imagePageValide(brouillon.imageUrl)) {
      setErreurPage("L’image doit utiliser un chemin public du site ou une adresse HTTPS.")
      return
    }

    const pageEnregistree = { ...brouillon, id: pageEnEdition?.id ?? nouvelIdPage(), slug, titre: brouillon.titre.trim() }
    const suivantes = pageEnEdition
      ? pagesPersonnalisees.map((page) => page.id === pageEnEdition.id ? pageEnregistree : page)
      : [...pagesPersonnalisees, pageEnregistree]
    setEnregistrementEnCours(true)
    setPageEnEdition(pageEnregistree)
    setBrouillon(pageEnregistree)
    const enregistreCoteServeur = await enregistrerPagesPersonnalisees(suivantes).catch(() => false)
    setEnregistrementEnCours(false)
    if (!enregistreCoteServeur) {
      setErreurPage("La page reste sur cet appareil, mais le serveur n’a pas confirmé la sauvegarde. Vérifie la connexion et la taille du contenu puis réessaie.")
      return
    }
    setEditeurOuvert(false)
  }

  function supprimerPage(page: PagePersonnalisee) {
    if (!window.confirm(`Supprimer la page « ${page.titre} » ?`)) return
    void enregistrerPagesPersonnalisees(pagesPersonnalisees.filter((item) => item.id !== page.id))
  }

  function reactiverTout() {
    if (aucuneDesactivee) return
    if (window.confirm("Réactiver toutes les pages du site ?")) {
      resetPages()
    }
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        {!compact && (
          <div>
            <p className="text-[13px] font-semibold text-brand-red">Configuration</p>
            <h1 className="mt-1 font-heading text-2xl font-extrabold text-text-primary md:text-3xl">
              Pages du site
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-text-secondary">
              Activez uniquement les activités proposées par ce client. La navbar,
              le pied de page et les accès directs s'adaptent immédiatement.
            </p>
          </div>
        )}
        <button
          type="button"
          onClick={reactiverTout}
          disabled={aucuneDesactivee}
          className="inline-flex w-fit items-center gap-2 rounded-lg border border-border-standard bg-white px-4 py-2.5 text-sm font-semibold text-text-primary transition-colors hover:bg-brand-light disabled:opacity-40"
        >
          <span className="material-symbols-outlined text-[19px]" aria-hidden="true">restart_alt</span>
          Tout réactiver
        </button>
      </header>

      {/* Aperçu de la navbar */}
      <section className="rounded-xl border border-border-light bg-white p-4 sm:p-5">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-heading text-base font-bold text-text-primary">Aperçu du menu public</h2>
          <span className="text-xs text-text-muted">{actives.length + 2} pages visibles</span>
        </div>

        <div className="mt-4 overflow-hidden rounded-lg bg-brand-blue-dark px-4 py-3 text-white sm:px-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="font-heading text-sm font-bold tracking-wide">{SITE.nom}</span>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] font-medium text-gray-300">
              <span className="text-white">Accueil</span>
              {actives.map((page) => (
                <span key={page.cle} className="text-white">{page.nom}</span>
              ))}
              <span className="text-white">Contact</span>
            </div>
            <span className="rounded-full bg-brand-red px-3 py-1 text-[11px] font-bold">
              Demander un devis
            </span>
          </div>
        </div>

        <p className="mt-2 text-xs text-text-muted">
          Les pages désactivées ne figurent plus dans ce menu. L'accueil et le contact restent toujours accessibles.
        </p>
      </section>

      <section className="rounded-xl border border-border-light bg-white p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-heading text-lg font-bold text-text-primary">Pages personnalisées</h2>
            <p className="mt-1 max-w-2xl text-sm text-text-secondary">
              Crée des pages indépendantes, compose leur contenu avec des blocs et choisis si elles apparaissent dans le menu.
            </p>
          </div>
          <button type="button" onClick={ouvrirCreation} className="inline-flex w-fit items-center gap-2 rounded-template bg-brand-red px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-red-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-red">
            <span className="material-symbols-outlined text-lg" aria-hidden="true">add</span>
            Créer une page
          </button>
        </div>

        {pagesPersonnalisees.length === 0 ? (
          <div className="mt-5 border-l-4 border-brand-blue bg-brand-light px-4 py-3">
            <p className="text-sm font-semibold text-text-primary">Aucune page personnalisée</p>
            <p className="mt-1 text-sm text-text-secondary">Commence par une page de présentation, une offre ou une information pratique.</p>
          </div>
        ) : (
          <ul className="mt-5 divide-y divide-border-light border-y border-border-light">
            {pagesPersonnalisees.map((page) => (
              <li key={page.id} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold text-text-primary">{page.titre}</p>
                    <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${page.publiee ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"}`}>
                      {page.publiee ? "Publiée" : "Brouillon"}
                    </span>
                    {page.afficherDansMenu && page.publiee && <span className="text-xs text-text-muted">Dans le menu</span>}
                  </div>
                  <p className="mt-1 truncate text-sm text-text-muted">/page/{page.slug} · {page.sections.length} section{page.sections.length === 1 ? "" : "s"}</p>
                </div>
                <div className="flex shrink-0 items-center gap-4">
                  {page.publiee && <Link to={`/page/${page.slug}`} target="_blank" rel="noreferrer" className="text-sm font-semibold text-brand-blue hover:underline">Voir</Link>}
                  <button type="button" onClick={() => ouvrirEdition(page)} className="text-sm font-semibold text-brand-red hover:underline">Modifier</button>
                  <button type="button" onClick={() => supprimerPage(page)} className="text-sm font-semibold text-text-muted hover:text-brand-red">Supprimer</button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="rounded-xl border border-border-light bg-white p-4 sm:p-5">
        <div>
          <h2 className="font-heading text-lg font-bold text-text-primary">Pages des services</h2>
          <p className="mt-1 max-w-2xl text-sm text-text-secondary">
            Ouvre une page pour modifier son introduction, ses sections et leur présentation. Les changements du service restent séparés.
          </p>
        </div>

        {services.length === 0 ? (
          <div className="mt-5 border-l-4 border-brand-blue bg-brand-light px-4 py-3">
            <p className="text-sm font-semibold text-text-primary">Aucun service à gérer</p>
            <p className="mt-1 text-sm text-text-secondary">Crée d’abord un service dans l’onglet Services, puis active sa page de présentation.</p>
          </div>
        ) : (
          <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {services.map((service) => {
              const pageActive = service.creerPage !== false
              return (
                <article key={service.id} className="flex min-w-0 flex-col border border-border-light p-4">
                  <div className="flex items-start gap-3">
                    <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-template ${service.couleur || "bg-brand-red"} text-white`} aria-hidden="true">
                      <span className="material-symbols-outlined text-xl">{service.icone || "handyman"}</span>
                    </span>
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate font-semibold text-text-primary">{service.titre}</h3>
                      <p className={`mt-1 text-xs font-medium ${pageActive ? "text-green-700" : "text-text-muted"}`}>
                        {pageActive ? "Page active" : "Page désactivée"}
                      </p>
                    </div>
                  </div>
                  <p className="mt-3 flex-1 text-sm text-text-secondary line-clamp-2">{service.description}</p>
                  <div className="mt-4 flex items-center justify-between border-t border-border-light pt-3">
                    {pageActive ? (
                      <Link to={cheminPageService(service.id)} target="_blank" rel="noreferrer" className="text-sm font-semibold text-brand-blue hover:underline">
                        Voir la page
                      </Link>
                    ) : (
                      <Link to="/admin/site?vue=services" className="text-sm font-semibold text-text-muted hover:text-brand-red">
                        Activer dans Services
                      </Link>
                    )}
                    <Link
                      to={`/admin/site/services/${service.id}/page`}
                      className="rounded-template px-3 py-2 text-sm font-semibold text-brand-red hover:bg-brand-light focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-red"
                    >
                      Modifier
                    </Link>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </section>

      {/* Pages configurables */}
      <section>
        <div className="mb-3 flex items-end justify-between gap-3">
          <div>
            <h2 className="font-heading text-lg font-bold text-text-primary">Activités</h2>
            <p className="text-xs text-text-muted">Cochez ce que le client propose réellement.</p>
          </div>
          <span className="text-xs font-semibold text-text-secondary">
            {actives.length} / {PAGES_SITE.length} actives
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {PAGES_SITE.map((page) => {
            const actif = pages[page.cle]
            return (
              <div
                key={page.cle}
                className={`flex flex-col rounded-xl border p-4 transition-colors ${
                  actif
                    ? "border-border-light bg-white"
                    : "border-border-light bg-brand-surface/70"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
                    actif ? "bg-brand-red/10 text-brand-red" : "bg-white text-text-muted"
                  }`} aria-hidden="true">
                    <span className="material-symbols-outlined text-[21px]">{ICONES[page.cle]}</span>
                  </span>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={actif}
                    aria-label={`${actif ? "Désactiver" : "Activer"} la page ${page.nom}`}
                    onClick={() => setPage(page.cle, !actif)}
                    className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
                      actif ? "bg-green-600" : "bg-gray-300"
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                        actif ? "translate-x-[22px]" : "translate-x-0.5"
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                </div>

                <div className="mt-3 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold text-text-primary">{page.nom}</p>
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      actif ? "bg-green-100 text-green-700" : "bg-gray-200 text-gray-600"
                    }`}>
                      {actif ? "Active" : "Désactivée"}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-text-secondary">{page.description}</p>
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-border-light pt-3">
                  <span className="font-mono text-[11px] text-text-muted">{page.to}</span>
                  {actif && (
                    <Link
                      to={page.to}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand-red hover:underline"
                    >
                      Voir
                      <span className="material-symbols-outlined text-[14px]" aria-hidden="true">open_in_new</span>
                    </Link>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* Pages verrouillées */}
      <section className="rounded-xl border border-dashed border-border-standard bg-white/60 p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-sm font-bold text-text-primary">Toujours actives</h2>
            <p className="text-xs text-text-muted">Ces deux pages ne peuvent pas être désactivées.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              { nom: "Accueil", to: "/", icone: "home" },
              { nom: "Contact", to: "/contact", icone: "mail" },
            ].map((page) => (
              <span
                key={page.nom}
                className="inline-flex items-center gap-1.5 rounded-full border border-border-light bg-white px-3 py-1.5 text-xs font-semibold text-text-secondary"
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">{page.icone}</span>
                {page.nom}
                <span className="material-symbols-outlined text-[14px] text-text-muted" aria-hidden="true">lock</span>
              </span>
            ))}
          </div>
        </div>
      </section>

      <p className="text-xs text-text-muted">
        Le réglage s'enregistre automatiquement et s'applique à tous les visiteurs.
      </p>

      {editeurOuvert && (
        <div className="fixed inset-0 z-[80] flex items-end justify-center bg-black/55 p-0 sm:items-center sm:p-5" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setEditeurOuvert(false) }}>
          <section role="dialog" aria-modal="true" aria-labelledby="titre-editeur-page" className="flex max-h-[95vh] w-full max-w-5xl flex-col overflow-hidden rounded-t-2xl bg-brand-light shadow-2xl sm:rounded-2xl">
            <header className="flex items-start justify-between gap-4 border-b border-border-light bg-white px-5 py-4 sm:px-7">
              <div>
                <h2 id="titre-editeur-page" className="font-heading text-xl font-bold text-text-primary">{pageEnEdition ? "Modifier la page" : "Créer une page"}</h2>
                <p className="mt-1 text-sm text-text-secondary">Rédige le haut de page, puis ajoute et ordonne les sections.</p>
              </div>
              <button type="button" onClick={() => setEditeurOuvert(false)} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-text-secondary hover:bg-brand-light" aria-label="Fermer l’éditeur">
                <span className="material-symbols-outlined" aria-hidden="true">close</span>
              </button>
            </header>

            <form onSubmit={enregistrerPage} className="min-h-0 flex-1 overflow-y-auto">
              <div className="space-y-5 px-5 py-5 sm:px-7">
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block sm:col-span-2">
                    <span className="mb-1 block text-sm font-medium text-text-primary">Titre de la page</span>
                    <input required maxLength={100} value={brouillon.titre} onChange={(event) => {
                      const titre = event.target.value
                      setBrouillon((courant) => ({
                        ...courant,
                        titre,
                        slug: !pageEnEdition && (!courant.slug || courant.slug === normaliserSlugPage(courant.titre))
                          ? normaliserSlugPage(titre)
                          : courant.slug,
                      }))
                    }} className="w-full rounded-lg border border-border-standard bg-white px-3 py-2.5 text-sm text-text-primary focus:border-brand-red focus:outline-none focus:ring-2 focus:ring-brand-red/30" />
                  </label>
                  <label className="block">
                    <span className="mb-1 block text-sm font-medium text-text-primary">Adresse de la page</span>
                    <div className="flex items-center rounded-lg border border-border-standard bg-white focus-within:border-brand-red focus-within:ring-2 focus-within:ring-brand-red/30">
                      <span className="pl-3 text-sm text-text-muted">/page/</span>
                      <input required maxLength={60} value={brouillon.slug} onChange={(event) => setBrouillon({ ...brouillon, slug: normaliserSlugPage(event.target.value) })} className="min-w-0 flex-1 rounded-r-lg bg-transparent px-2 py-2.5 text-sm text-text-primary focus:outline-none" placeholder="nom-de-page" />
                    </div>
                  </label>
                  <label className="block">
                    <span className="mb-1 block text-sm font-medium text-text-primary">Surtitre</span>
                    <input maxLength={80} value={brouillon.surtitre} onChange={(event) => setBrouillon({ ...brouillon, surtitre: event.target.value })} className="w-full rounded-lg border border-border-standard bg-white px-3 py-2.5 text-sm text-text-primary focus:border-brand-red focus:outline-none focus:ring-2 focus:ring-brand-red/30" placeholder="Ex. À propos" />
                  </label>
                  <label className="block sm:col-span-2">
                    <span className="mb-1 block text-sm font-medium text-text-primary">Introduction</span>
                    <textarea rows={3} maxLength={600} value={brouillon.chapeau} onChange={(event) => setBrouillon({ ...brouillon, chapeau: event.target.value })} className="w-full rounded-lg border border-border-standard bg-white px-3 py-2.5 text-sm text-text-primary focus:border-brand-red focus:outline-none focus:ring-2 focus:ring-brand-red/30" />
                  </label>
                  <label className="block sm:col-span-2">
                    <span className="mb-1 block text-sm font-medium text-text-primary">Image de couverture (URL HTTPS ou chemin public)</span>
                    <input value={brouillon.imageUrl} onChange={(event) => setBrouillon({ ...brouillon, imageUrl: event.target.value })} className="w-full rounded-lg border border-border-standard bg-white px-3 py-2.5 text-sm text-text-primary focus:border-brand-red focus:outline-none focus:ring-2 focus:ring-brand-red/30" placeholder="/api/site/media/photo.jpg" />
                  </label>
                  <div className="sm:col-span-2">
                    <MediaFilePicker type="image" onUploaded={(imageUrl) => setBrouillon((courant) => ({ ...courant, imageUrl }))} />
                  </div>
                </div>

                <div className="grid gap-3 border-y border-border-light py-4 sm:grid-cols-2">
                  <label className="flex items-start gap-3 text-sm text-text-primary">
                    <input type="checkbox" checked={brouillon.publiee} onChange={(event) => setBrouillon({ ...brouillon, publiee: event.target.checked, afficherDansMenu: event.target.checked && brouillon.afficherDansMenu })} className="mt-0.5 h-4 w-4 accent-[#C41E3A]" />
                    <span><span className="block font-semibold">Publier cette page</span><span className="mt-0.5 block text-xs text-text-muted">Les visiteurs pourront ouvrir son adresse.</span></span>
                  </label>
                  <label className={`flex items-start gap-3 text-sm ${brouillon.publiee ? "text-text-primary" : "text-text-muted"}`}>
                    <input type="checkbox" checked={brouillon.afficherDansMenu} disabled={!brouillon.publiee} onChange={(event) => setBrouillon({ ...brouillon, afficherDansMenu: event.target.checked })} className="mt-0.5 h-4 w-4 accent-[#C41E3A]" />
                    <span><span className="block font-semibold">Afficher dans le menu</span><span className="mt-0.5 block text-xs text-text-muted">Le lien apparaît sur les trois compositions du site.</span></span>
                  </label>
                </div>

                <ServicePageEditor
                  sections={brouillon.sections}
                  layout={brouillon.pageLayout}
                  detailPosition="before"
                  pageActive={brouillon.publiee}
                  description="Compose cette page avec du texte, des images, des vidéos, des listes et des appels à l’action. Les fichiers peuvent être téléversés depuis ton appareil."
                  messagePageInactive="Cette page est un brouillon et reste cachée aux visiteurs jusqu’à sa publication."
                  afficherPositionDetail={false}
                  onSectionsChange={(sections) => setBrouillon((courant) => ({ ...courant, sections }))}
                  onLayoutChange={(pageLayout) => setBrouillon((courant) => ({ ...courant, pageLayout }))}
                  onDetailPositionChange={() => undefined}
                />
                {erreurPage && <p role="alert" className="border-l-4 border-brand-red bg-red-50 px-4 py-3 text-sm font-medium text-red-800">{erreurPage}</p>}
              </div>

              <footer className="sticky bottom-0 flex justify-end gap-3 border-t border-border-light bg-white px-5 py-4 sm:px-7">
                <button type="button" onClick={() => setEditeurOuvert(false)} disabled={enregistrementEnCours} className="rounded-template border border-border-standard px-4 py-2.5 text-sm font-semibold text-text-secondary hover:bg-brand-light disabled:opacity-50">Annuler</button>
                <button type="submit" disabled={enregistrementEnCours} className="rounded-template bg-brand-red px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-red-dark disabled:cursor-wait disabled:opacity-70">{enregistrementEnCours ? "Enregistrement…" : pageEnEdition ? "Enregistrer" : "Créer la page"}</button>
              </footer>
            </form>
          </section>
        </div>
      )}
    </div>
  )
}
