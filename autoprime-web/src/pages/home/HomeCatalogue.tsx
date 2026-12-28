import { useMemo, useState, type FormEvent } from "react"
import { Link } from "react-router-dom"
import ImageHero from "@/assets/voiture.jpg"
import { useVehicules } from "@/hooks/useVehicules"
import { type Vehicule } from "@/types/vehicule"
import { useEngagements, useTemoignages } from "@/config/contenu"
import { telHref } from "@/config/site"
import { useEntreprise } from "@/config/entreprise"
import { useTextesSite } from "@/config/textesSite"
import { useAdminServices } from "@/config/contenu"
import { cheminPageService } from "@/config/servicePages"
import AccueilHeroCarousel from "@/components/AccueilHeroCarousel"
import VehicleCard from "@/components/VehicleCard"
import VehicleModal from "@/components/VehicleModal"
import SectionChiffres from "@/components/SectionChiffres"
import Reveal from "@/components/Reveal"

type ServiceFiltre = "Tous" | "Vente" | "Location"

/**
 * Composition « Catalogue » — inventaire de concession.
 *
 * Tout est orienté recherche : barre utilitaire, moteur de recherche dans le
 * hero, rayons en tuiles, grille dense avec rail de filtres collant. Angles
 * nets, titres condensés en capitales, chiffres tabulaires.
 *
 * Mouvement : vif et fonctionnel (160–360 ms, ease-out). Les blocs entrent en
 * cascade courte, la grille se recompose à chaque filtre, les tuiles réagissent
 * au survol. Rien ne traîne : on cherche, on trouve.
 */
export default function HomeCatalogue() {
  const entreprise = useEntreprise()
  const textes = useTextesSite()
  const engagements = useEngagements()
  const temoignages = useTemoignages()
  const [service, setService] = useState<ServiceFiltre>("Tous")
  const [marque, setMarque] = useState("")
  const [terme, setTerme] = useState("")
  const [filtresOuverts, setFiltresOuverts] = useState(false)
  const [vehiculeActif, setVehiculeActif] = useState<Vehicule | null>(null)

  const { vehicules } = useVehicules()

  const servicesListe = useAdminServices()

  const marques = useMemo(
    () => Array.from(new Set(vehicules.map((v) => v.marque))).sort(),
    [vehicules]
  )

  const inventaire = useMemo(() => {
    const recherche = terme.trim().toLowerCase()
    return vehicules.filter((vehicule) => {
      if (service !== "Tous" && vehicule.service !== service) return false
      if (marque && vehicule.marque !== marque) return false
      if (
        recherche &&
        !`${vehicule.marque} ${vehicule.model} ${vehicule.type} ${vehicule.annee}`.toLowerCase().includes(recherche)
      ) {
        return false
      }
      return true
    })
  }, [vehicules, service, marque, terme])

  const descendreVersInventaire = () => {
    document.getElementById("inventaire")?.scrollIntoView({ behavior: "smooth", block: "start" })
  }

  const validerRecherche = (event: FormEvent) => {
    event.preventDefault()
    descendreVersInventaire()
  }

  const reinitialiser = () => {
    setService("Tous")
    setMarque("")
    setTerme("")
  }

  return (
    <>
      <main className="home-catalogue bg-white">
        {/* ────────── HERO : MOTEUR DE RECHERCHE ────────── */}
        <section className="catalogue-home-hero site-nav-offset relative overflow-hidden bg-brand-blue-dark text-white">
          <AccueilHeroCarousel
            fallback={ImageHero}
            fallbackClassName="catalogue-hero-fallback"
            className="catalogue-hero-media pointer-events-none absolute inset-0 h-full w-full object-cover opacity-25"
            ariaLabel="Galerie média de l'accueil Catalogue"
            controlsClassName="bottom-4 right-4 sm:bottom-5 sm:right-5"
          />
          <div
            className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-brand-red/25 blur-3xl animate-soft-glow"
            aria-hidden="true"
          />
          <div className="catalogue-hero-content relative max-w-[92rem] mx-auto px-5 py-12 grid gap-12 lg:grid-cols-[1.5fr_1fr]">
            <div>
              <Reveal speed="quick">
                <p className="text-[12px] font-bold uppercase tracking-[0.22em] text-gray-400">{entreprise.baseline}</p>
              </Reveal>
              <Reveal delay={60} speed="quick">
                <h1 className="mt-3 text-4xl leading-[1.02] md:text-5xl lg:text-6xl">
                  <span className="hidden md:inline">{textes["catalogue.hero.titre"]}</span>
                  <span className="md:hidden">{textes["catalogue.hero.titreMobile"]}</span>
                </h1>
              </Reveal>
              <Reveal delay={120} speed="quick">
                <p className="mt-4 max-w-xl text-gray-300">
                  <span className="hidden md:inline">{textes["catalogue.hero.description"]}</span>
                  <span className="md:hidden">{textes["catalogue.hero.descriptionMobile"]}</span>
                </p>
              </Reveal>

              <Reveal delay={180} speed="quick">
                <form onSubmit={validerRecherche} className="catalogue-home-search mt-8 grid gap-3 bg-white p-3 shadow-[0_20px_50px_-30px_rgba(0,0,0,0.7)] sm:grid-cols-[10rem_1fr_auto]" role="search">
                  <label className="sr-only" htmlFor="hero-service">Service</label>
                  <select
                    id="hero-service"
                    value={service}
                    onChange={(event) => setService(event.target.value as ServiceFiltre)}
                    className="hidden border border-black/15 bg-brand-surface px-3 py-3 text-sm font-semibold text-text-primary transition-shadow focus:outline-none focus:ring-2 focus:ring-brand-red/40 md:block"
                  >
                    <option value="Tous">{textes["catalogue.hero.typeTous"]}</option>
                    <option value="Vente">{textes["catalogue.hero.typeVente"]}</option>
                    <option value="Location">{textes["catalogue.hero.typeLocation"]}</option>
                  </select>

                  <label className="sr-only" htmlFor="hero-service-mobile">Service</label>
                  <select
                    id="hero-service-mobile"
                    value={service}
                    onChange={(event) => setService(event.target.value as ServiceFiltre)}
                    className="border border-black/15 bg-brand-surface px-3 py-3 text-sm font-semibold text-text-primary transition-shadow focus:outline-none focus:ring-2 focus:ring-brand-red/40 md:hidden"
                  >
                    <option value="Tous">{textes["catalogue.hero.typeTousMobile"]}</option>
                    <option value="Vente">{textes["catalogue.hero.typeVente"]}</option>
                    <option value="Location">{textes["catalogue.hero.typeLocation"]}</option>
                  </select>

                  <label className="sr-only" htmlFor="hero-terme">Mot-clé</label>
                  <div className="relative hidden md:block">
                    <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-xl text-text-muted" aria-hidden="true">
                      search
                    </span>
                    <input
                      id="hero-terme"
                      value={terme}
                      onChange={(event) => setTerme(event.target.value)}
                      placeholder={textes["catalogue.hero.recherche"]}
                      className="w-full border border-black/15 py-3 pl-11 pr-3 text-sm text-text-primary transition-shadow placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-brand-red/40"
                    />
                  </div>

                  <label className="sr-only" htmlFor="hero-terme-mobile">Mot-clé</label>
                  <div className="relative md:hidden">
                    <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-xl text-text-muted" aria-hidden="true">
                      search
                    </span>
                    <input
                      id="hero-terme-mobile"
                      value={terme}
                      onChange={(event) => setTerme(event.target.value)}
                      placeholder={textes["catalogue.hero.rechercheMobile"]}
                      className="w-full border border-black/15 py-3 pl-11 pr-3 text-sm text-text-primary transition-shadow placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-brand-red/40"
                    />
                  </div>

                  <button type="submit" className="group bg-brand-red px-8 py-3 text-sm font-bold uppercase tracking-wide text-white transition-colors hover:bg-brand-red-dark">
                    <span className="inline-flex items-center gap-2">
                      {textes["catalogue.hero.rechercher"]}
                      <span className="material-symbols-outlined text-[17px] transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true">arrow_forward</span>
                    </span>
                  </button>
                </form>
              </Reveal>

              <Reveal delay={240} speed="quick">
                <div className="catalogue-hero-shortcuts mt-5 flex flex-wrap gap-x-7 gap-y-2 text-[13px] text-gray-300">
                  <Link to="/location" className="group inline-flex items-center gap-1 transition-colors hover:text-white">{textes["catalogue.hero.louer"]}<span className="material-symbols-outlined text-[14px] transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true">north_east</span></Link>
                  <Link to="/transit" className="group inline-flex items-center gap-1 transition-colors hover:text-white">{textes["catalogue.hero.importer"]}<span className="material-symbols-outlined text-[14px] transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true">north_east</span></Link>
                  <Link to="/mes-demandes" className="group inline-flex items-center gap-1 transition-colors hover:text-white">{textes["catalogue.hero.suivre"]}<span className="material-symbols-outlined text-[14px] transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true">north_east</span></Link>
                </div>
              </Reveal>
            </div>

            <div className="catalogue-hero-stats grid grid-cols-2 gap-px self-start bg-white/10">
              {entreprise.statistiques.map((stat, index) => (
                <Reveal key={stat.id} delay={120 + index * 70} speed="quick">
                  <div className="group h-full border-l-2 border-brand-red bg-brand-blue-dark px-5 py-6 transition-colors duration-300 hover:bg-brand-blue">
                    <p className="text-3xl font-bold tabular-nums text-white">{stat.chiffre}</p>
                    <p className="mt-1 text-[12px] font-semibold uppercase tracking-wide text-gray-400 transition-colors group-hover:text-gray-200">{stat.label}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ────────── RAYONS ────────── */}
        <section className="catalogue-departments border-b border-black/10">
          <div className="max-w-[92rem] mx-auto px-5 py-10">
            <Reveal>
              <div className="flex flex-wrap items-end justify-between gap-4">
                <h2 className="text-2xl">{textes["catalogue.rayons.titre"]}</h2>
                <Link to="/services" className="group inline-flex items-center gap-1.5 text-[13px] font-bold uppercase tracking-wide text-brand-red transition-colors hover:text-brand-red-dark">
                  {textes["catalogue.rayons.lien"]}
                  <span className="material-symbols-outlined text-[16px] transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true">arrow_forward</span>
                </Link>
              </div>
            </Reveal>

            <div className="catalogue-departments-grid mt-5 grid gap-px bg-black/10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
              {servicesListe.map((rayon, index) => (
                <Reveal key={rayon.id} delay={index * 40} speed="quick" className="bg-white">
                  <Link
                    to={rayon.hasLink && rayon.lien ? rayon.lien : rayon.creerPage !== false ? cheminPageService(rayon.id) : "/services"}
                    className="catalogue-department-card group relative flex h-full flex-col overflow-hidden bg-white p-5 transition-colors duration-200 hover:bg-brand-surface"
                  >
                    <span className="absolute inset-x-0 top-0 h-0.5 origin-left scale-x-0 bg-brand-red transition-transform duration-300 group-hover:scale-x-100" aria-hidden="true" />
                    <span className="material-symbols-outlined text-3xl text-brand-red transition-transform duration-300 group-hover:-translate-y-0.5" aria-hidden="true">{rayon.icone}</span>
                    <h3 className="mt-3 text-[15px] leading-tight text-text-primary transition-colors duration-200 group-hover:text-brand-red">{rayon.titre}</h3>
                    <p className="mt-2 text-[13px] leading-relaxed text-text-secondary">{rayon.description}</p>
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ────────── INVENTAIRE ────────── */}
        <section id="inventaire" className="bg-brand-surface border-b border-black/10 py-12">
          <div className="max-w-[92rem] mx-auto px-5 grid gap-8 lg:grid-cols-[16rem_minmax(0,1fr)]">
            <aside className="self-start border border-black/10 bg-white lg:sticky lg:top-[11.5rem]">
              <div className="flex items-center justify-between border-b border-black/10 px-4 py-3">
                <p className="text-[12px] font-bold uppercase tracking-wide text-text-primary">Filtres</p>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setFiltresOuverts(!filtresOuverts)}
                    aria-expanded={filtresOuverts}
                    aria-controls="filtres-accueil-catalogue"
                    className="inline-flex min-h-11 items-center gap-1 text-[12px] font-semibold text-text-secondary lg:hidden"
                  >
                    {filtresOuverts ? "Masquer" : "Afficher"}
                    <span className="material-symbols-outlined text-lg" aria-hidden="true">{filtresOuverts ? "expand_less" : "expand_more"}</span>
                  </button>
                  <button onClick={reinitialiser} className="text-[12px] font-semibold text-brand-red transition-colors hover:text-brand-red-dark">
                    Effacer
                  </button>
                </div>
              </div>

              <div id="filtres-accueil-catalogue" className={filtresOuverts ? "block" : "hidden lg:block"}>
              <div className="px-4 py-4 border-b border-black/10">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-text-muted mb-3">Service</p>
                <div className="flex flex-col gap-2">
                  {(["Tous", "Vente", "Location"] as ServiceFiltre[]).map((valeur) => (
                    <button
                      key={valeur}
                      onClick={() => setService(valeur)}
                      aria-pressed={service === valeur}
                      className={`relative min-h-11 w-full text-left text-sm font-semibold transition-colors duration-200 ${service === valeur ? "text-brand-red" : "text-text-secondary hover:text-text-primary"}`}
                    >
                      <span
                        className={`absolute -left-3 top-1/2 h-3.5 w-0.5 -translate-y-1/2 bg-brand-red transition-transform duration-200 ${
                          service === valeur ? "scale-y-100" : "scale-y-0"
                        }`}
                        aria-hidden="true"
                      />
                      {valeur === "Tous" ? "Tous les véhicules" : valeur}
                    </button>
                  ))}
                </div>
              </div>

              <div className="px-4 py-4">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-text-muted mb-3">Marque</p>
                <div className="flex flex-col gap-2 max-h-64 overflow-y-auto">
                  <button
                    onClick={() => setMarque("")}
                    aria-pressed={marque === ""}
                    className={`relative min-h-11 w-full text-left text-sm font-semibold transition-colors duration-200 ${marque === "" ? "text-brand-red" : "text-text-secondary hover:text-text-primary"}`}
                  >
                    <span
                      className={`absolute -left-3 top-1/2 h-3.5 w-0.5 -translate-y-1/2 bg-brand-red transition-transform duration-200 ${
                        marque === "" ? "scale-y-100" : "scale-y-0"
                      }`}
                      aria-hidden="true"
                    />
                    Toutes les marques
                  </button>
                  {marques.map((valeur) => (
                    <button
                      key={valeur}
                      onClick={() => setMarque(valeur)}
                      aria-pressed={marque === valeur}
                      className={`relative min-h-11 w-full text-left text-sm font-semibold transition-colors duration-200 ${marque === valeur ? "text-brand-red" : "text-text-secondary hover:text-text-primary"}`}
                    >
                      <span
                        className={`absolute -left-3 top-1/2 h-3.5 w-0.5 -translate-y-1/2 bg-brand-red transition-transform duration-200 ${
                          marque === valeur ? "scale-y-100" : "scale-y-0"
                        }`}
                        aria-hidden="true"
                      />
                      {valeur}
                    </button>
                  ))}
                </div>
              </div>
              </div>
            </aside>

            <div>
              <Reveal>
                <div className="flex flex-wrap items-end justify-between gap-4 border-b border-black/10 pb-4">
                  <div>
                    <h2 className="text-2xl">{textes["catalogue.inventaire.titre"]}</h2>
                    <p key={`${inventaire.length}-${service}-${marque}`} aria-live="polite" className="mt-1 animate-rise text-[13px] text-text-secondary">
                      {inventaire.length} véhicule{inventaire.length > 1 ? "s" : ""}
                      {service !== "Tous" && ` en ${service.toLowerCase()}`}
                      {marque && ` — ${marque}`}
                      {terme && ` — « ${terme} »`}
                    </p>
                  </div>
                  <Link to="/vente" className="group inline-flex items-center gap-1.5 text-[13px] font-bold uppercase tracking-wide text-brand-red transition-colors hover:text-brand-red-dark">
                    {textes["catalogue.inventaire.lien"]}
                    <span className="material-symbols-outlined text-[16px] transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true">arrow_forward</span>
                  </Link>
                </div>
              </Reveal>

              {inventaire.length === 0 ? (
                <div className="mt-8 animate-rise border border-black/10 bg-white p-8 text-center">
                  <p className="text-lg font-bold text-text-primary">{textes["catalogue.inventaire.videTitre"]}</p>
                  <p className="mt-2 text-sm text-text-secondary">{textes["catalogue.inventaire.videDescription"]}</p>
                  <div className="mt-5 flex flex-wrap justify-center gap-3">
                    <button onClick={reinitialiser} className="border border-black/15 px-5 py-2.5 text-[13px] font-bold uppercase tracking-wide text-text-primary transition-colors hover:border-brand-red hover:text-brand-red">
                      {textes["catalogue.inventaire.reinitialiser"]}
                    </button>
                    <Link to="/contact" className="bg-brand-red px-5 py-2.5 text-[13px] font-bold uppercase tracking-wide text-white transition-colors hover:bg-brand-red-dark">
                      {textes["catalogue.inventaire.demander"]}
                    </Link>
                  </div>
                </div>
              ) : (
                <div key={`${service}|${marque}`} className="catalogue-results vehicle-results-grid mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {inventaire.map((vehicule, index) => (
                    <Reveal key={vehicule.id} delay={Math.min(index, 8) * 35} speed="quick" className="h-full">
                      <VehicleCard vehicule={vehicule} onVoirDetails={setVehiculeActif} />
                    </Reveal>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* ────────── CHIFFRES CLÉS ────────── */}
        <Reveal>
          <SectionChiffres />
        </Reveal>

        {/* ────────── GARANTIES ────────── */}
        {engagements.length > 0 && (
          <section className="catalogue-guarantees py-12 border-b border-black/10">
            <div className="catalogue-guarantees-grid max-w-[92rem] mx-auto px-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {engagements.map((valeur, index) => (
                <Reveal key={valeur.id} delay={index * 60} speed="quick">
                  <div className="group border-l-2 border-brand-red pl-5">
                    <span className="material-symbols-outlined text-3xl text-brand-blue transition-transform duration-300 group-hover:-translate-y-0.5" aria-hidden="true">{valeur.icone}</span>
                    <h3 className="mt-3 text-lg leading-tight text-text-primary">{valeur.titre}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-text-secondary">{valeur.description}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </section>
        )}

        {/* ────────── AVIS ────────── */}
        {temoignages.length > 0 && (
          <section className="catalogue-testimonials py-12 bg-brand-surface">
            <div className="max-w-[92rem] mx-auto px-5">
              <Reveal>
                <div className="flex flex-wrap items-end justify-between gap-4 border-b border-black/10 pb-4">
                  <h2 className="text-2xl">{textes["catalogue.temoignages.titre"]}</h2>
                  <p className="text-[13px] font-semibold text-text-secondary">
                    {textes["catalogue.temoignages.stats"]
                      .replace("{taux}", entreprise.statistiques[2]?.chiffre ?? "")
                      .replace("{ventes}", (entreprise.statistiques[1]?.chiffre ?? "").replace("+", ""))}
                  </p>
                </div>
              </Reveal>
              <div className="catalogue-testimonial-rail mt-6 grid gap-4 lg:grid-cols-3">
                {temoignages.map((avis, index) => (
                  <Reveal key={avis.id} delay={index * 70} speed="quick" className="catalogue-testimonial-item h-full">
                    <figure className="catalogue-testimonial-card h-full border border-black/10 bg-white p-5 transition-[transform,border-color,box-shadow] duration-300 hover:-translate-y-0.5 hover:border-brand-red/40 hover:shadow-[0_16px_36px_-30px_rgba(15,23,42,0.5)]">
                      <div className="flex items-center gap-1 text-brand-red" aria-label="5 étoiles">
                        {[0, 1, 2, 3, 4].map((etoile) => (
                          <span key={etoile} className="material-symbols-outlined text-[18px]">star</span>
                        ))}
                      </div>
                      <blockquote className="mt-3 text-sm leading-relaxed text-text-secondary">« {avis.message} »</blockquote>
                      <figcaption className="mt-4 flex items-center gap-3 border-t border-black/5 pt-3">
                        <span className="flex h-9 w-9 items-center justify-center bg-brand-blue text-[12px] font-bold text-white">{avis.initiales}</span>
                        <span className="text-[13px] font-bold text-text-primary">{avis.nom}</span>
                      </figcaption>
                    </figure>
                  </Reveal>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ────────── CTA ────────── */}
        <section className="relative overflow-hidden bg-brand-red text-white">
          <div
            className="pointer-events-none absolute inset-0 opacity-10 animate-stripe-drift"
            style={{ backgroundImage: "repeating-linear-gradient(45deg, currentColor 0 1px, transparent 1px 22px)" }}
            aria-hidden="true"
          />
          <div className="relative max-w-[92rem] mx-auto px-5 py-8 flex flex-col items-start justify-between gap-5 md:flex-row md:items-center">
            <p className="text-xl leading-tight md:text-2xl">{textes["catalogue.cta.description"]}</p>
            <div className="flex flex-wrap gap-3">
              <Link to="/contact" className="group inline-flex items-center gap-2 bg-white px-6 py-3 text-[13px] font-bold uppercase tracking-wide text-brand-red transition-colors hover:bg-gray-100">
                {textes["catalogue.cta.demander"]}
                <span className="material-symbols-outlined text-[17px] transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true">arrow_forward</span>
              </Link>
              <a href={telHref(entreprise.telephoneMobile)} className="border border-white/60 px-6 py-3 text-[13px] font-bold uppercase tracking-wide text-white transition-colors hover:bg-white/10">
                {entreprise.telephoneMobile}
              </a>
            </div>
          </div>
        </section>
      </main>

      {vehiculeActif && <VehicleModal vehicule={vehiculeActif} onClose={() => setVehiculeActif(null)} />}
    </>
  )
}
