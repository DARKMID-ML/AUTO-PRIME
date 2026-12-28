import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import ImageHero from "@/assets/voiture.jpg";
import AccueilHeroCarousel from "@/components/AccueilHeroCarousel";
import { useVehicules } from "@/hooks/useVehicules";
import { type Vehicule } from "@/types/vehicule";
import { useDomaines, useEngagements, useTemoignages } from "@/config/contenu";
import { useEntreprise } from "@/config/entreprise";
import { useTextesSite } from "@/config/textesSite";
import { useMediaAccueil } from "@/config/accueil";
import { usePages } from "@/config/pages";
import VehicleModal from "@/components/VehicleModal";
import SectionChiffres from "@/components/SectionChiffres";
import Reveal from "@/components/Reveal";
import { useAfficherPrixVehicules } from "@/config/affichagePrix";

type Onglet = "Tous" | "Vente" | "Location";

const kicker = "text-[11px] font-bold uppercase tracking-[0.2em] text-brand-red";
const filet = "border-[color:var(--at-line)]";

/**
 * Composition « Atelier » — concession technique.
 *
 * Navigation en haut (comme tout le monde), hero coupé, services en cartes,
 * parc en fiches horizontales et témoignages en cartes. L'identité Atelier
 * passe par la matière et la typographie, pas par un parcours exotique.
 *
 * Mouvement : machine nette et précise. Les blocs se révèlent par balayage
 * (clip / glissement latéral), les filets se déploient, les cartes prennent
 * vie au survol. Rythme corporate : 500 ms, easing (0.2, 0, 0, 1).
 */
export default function HomeAtelier() {
  const entreprise = useEntreprise();
  const textes = useTextesSite();
  const mediaAccueil = useMediaAccueil();
  const fondIntegral = mediaAccueil.fondIntegralAtelier === true;
  const pages = usePages();
  const domaines = useDomaines();
  const engagements = useEngagements();
  const temoignages = useTemoignages();
  const { vehicules } = useVehicules();
  const afficherPrix = useAfficherPrixVehicules();

  const [onglet, setOnglet] = useState<Onglet>("Tous");
  const [vehiculeActif, setVehiculeActif] = useState<Vehicule | null>(null);

  const catalogueActif = pages.vente || pages.location;
  const onglets: Onglet[] = [
    "Tous",
    ...(pages.vente ? (["Vente"] as Onglet[]) : []),
    ...(pages.location ? (["Location"] as Onglet[]) : []),
  ];
  const ongletEffectif = onglets.includes(onglet) ? onglet : "Tous";

  const vedettes = useMemo(
    () =>
      vehicules
        .filter((v) => ongletEffectif === "Tous" || v.service === ongletEffectif)
        .slice(0, 6),
    [vehicules, ongletEffectif],
  );

  return (
    <>
      <main className="home-atelier">
        {/* ── Hero coupé ─────────────────────────────────────────────── */}
        <section className={`atelier-home-hero site-nav-offset relative overflow-hidden border-b border-[color:var(--at-line)] ${fondIntegral ? "min-h-svh bg-[color:var(--at-ink)]" : "bg-[color:var(--at-paper)] px-5 md:px-10"}`}>
          {fondIntegral && (
            <>
              <AccueilHeroCarousel fallback={ImageHero} className="atelier-home-hero-image h-full w-full object-cover" />
              <div
                className="atelier-home-hero-shade absolute inset-0"
                style={{ background: "linear-gradient(90deg, rgba(23,26,28,.94) 0%, rgba(23,26,28,.78) 48%, rgba(23,26,28,.38) 100%)" }}
                aria-hidden="true"
              />
            </>
          )}
          <div className={`atelier-home-hero-layout relative z-10 mx-auto grid max-w-[86rem] ${fondIntegral ? "min-h-svh grid-cols-1 items-center px-5 py-16 md:px-10" : "lg:grid-cols-[1.05fr_0.95fr]"}`}>
            <div className={`atelier-home-hero-copy flex flex-col justify-center ${fondIntegral ? "max-w-3xl py-14 text-white md:py-20" : "border-b border-[color:var(--at-line)] py-14 lg:border-b-0 lg:border-r lg:py-20 lg:pr-10"}`}>
              <Reveal speed="snappy">
                <div className="flex items-center gap-3">
                  <span className="line-grow h-px w-10 bg-brand-red" aria-hidden="true" />
                  <p className={fondIntegral ? "text-[11px] font-bold uppercase tracking-[0.2em] text-white/75" : kicker}>{textes["atelier.hero.kicker"]} — {entreprise.adresseVille}</p>
                </div>
              </Reveal>

              <Reveal delay={80} speed="snappy">
                <h1 className={`mt-5 max-w-2xl font-heading text-5xl font-extrabold leading-[0.92] tracking-[-0.035em] md:text-6xl xl:text-7xl ${fondIntegral ? "text-white" : "text-text-primary"}`}>
                  <span className="hidden md:inline">{textes["atelier.hero.titre"]}</span>
                  <span className="md:hidden">{textes["atelier.hero.titreMobile"]}</span>
                </h1>
              </Reveal>

              <Reveal delay={160} speed="snappy">
                <p className={`mt-6 max-w-md text-base leading-7 ${fondIntegral ? "text-white/80" : "text-text-secondary"}`}>
                  <span className="hidden md:inline">{textes["atelier.hero.description"]}</span>
                  <span className="md:hidden">{textes["atelier.hero.descriptionMobile"]}</span>
                </p>
              </Reveal>

              <Reveal delay={240} speed="snappy">
                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                  {catalogueActif && (
                    <Link
                      to={pages.vente ? "/vente" : "/location"}
                      className="group inline-flex items-center justify-center gap-2 rounded-template bg-brand-red px-6 py-3.5 text-[11px] font-bold uppercase tracking-[0.14em] text-white transition-all duration-200 hover:bg-brand-red-dark"
                    >
                      {textes["atelier.hero.catalogue"]}
                      <span className="material-symbols-outlined text-[17px] transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true">arrow_forward</span>
                    </Link>
                  )}
                  <Link
                    to="/contact"
                    className={`inline-flex items-center justify-center gap-2 rounded-template border-2 px-6 py-3.5 text-[11px] font-bold uppercase tracking-[0.14em] transition-colors duration-200 ${fondIntegral ? "border-white/70 text-white hover:bg-white hover:text-[color:var(--at-ink)]" : "border-[color:var(--at-ink)] text-text-primary hover:bg-[color:var(--at-ink)] hover:text-[color:var(--at-paper)]"}`}
                  >
                    {textes["atelier.hero.rendezVous"]}
                  </Link>
                </div>
              </Reveal>

              <Reveal delay={320} speed="snappy">
                <dl className={`mt-10 grid grid-cols-3 gap-4 border-t-2 pt-5 text-[11px] uppercase tracking-[0.1em] ${fondIntegral ? "border-white/35 text-white/75" : "border-[color:var(--at-line)] text-text-secondary"}`}>
                  <div className="min-w-0">
                    <dt className={fondIntegral ? "text-white/55" : "text-text-muted"}>{textes["atelier.stats.experience"]}</dt>
                    <dd className={`mt-1 break-words font-heading text-lg font-extrabold leading-tight md:text-xl ${fondIntegral ? "text-white" : "text-text-primary"}`}>{entreprise.anciennete}</dd>
                  </div>
                  <div className="min-w-0">
                    <dt className={fondIntegral ? "text-white/55" : "text-text-muted"}>{textes["atelier.stats.vehicules"]}</dt>
                    <dd className={`mt-1 font-heading text-2xl font-extrabold tabular-nums ${fondIntegral ? "text-white" : "text-text-primary"}`}>{vehicules.length}</dd>
                  </div>
                  <div className="min-w-0">
                    <dt className={fondIntegral ? "text-white/55" : "text-text-muted"}>{textes["atelier.stats.ville"]}</dt>
                    <dd className={`mt-1 font-heading text-2xl font-extrabold ${fondIntegral ? "text-white" : "text-text-primary"}`}>{entreprise.adresseVille}</dd>
                  </div>
                </dl>
              </Reveal>
            </div>

            {!fondIntegral && <div className="atelier-hero-visual relative min-h-[420px] overflow-hidden rounded-template lg:min-h-full">
              <AccueilHeroCarousel
                fallback={ImageHero}
                className="atelier-home-hero-image h-full w-full object-cover"
              />
              <div
                className="absolute inset-0"
                style={{ background: "linear-gradient(to top, rgba(23,26,28,.78) 0%, rgba(23,26,28,.08) 48%, transparent 72%)" }}
                aria-hidden="true"
              />
              <Reveal delay={420} variant="left" speed="snappy" className="absolute inset-x-5 bottom-5 sm:inset-x-6 sm:bottom-6 lg:inset-x-8 lg:bottom-8">
                <div className="border-l-2 border-white/70 pl-4 text-white sm:pl-5">
                  <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-white/75">{textes["atelier.hero.legende"]}</p>
                  <p className="mt-2 font-heading text-2xl font-extrabold leading-tight md:text-3xl">
                    {textes["atelier.hero.activites"]}
                  </p>
                  <p className="mt-2 max-w-lg text-sm leading-6 text-white/80">
                    {textes["atelier.hero.promesse"]}
                  </p>
                </div>
              </Reveal>
            </div>}
          </div>
        </section>

        {/* ── Établis / services en cartes ──────────────────────────── */}
        {pages.services && domaines.length > 0 && (
          <section className={`atelier-services-section border-b-2 ${filet} px-5 py-16 md:px-10`}>
            <div className="mx-auto max-w-[86rem]">
              <Reveal>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <div className="flex items-center gap-3">
                      <span className="line-reveal h-px w-8 bg-brand-red" aria-hidden="true" />
                      <p className={kicker}>{textes["atelier.services.kicker"]}</p>
                    </div>
                    <h2 className="mt-2 font-heading text-3xl font-extrabold tracking-[-0.025em] text-text-primary md:text-4xl">
                      {textes["atelier.services.titre"]}
                    </h2>
                  </div>
                  <Link to="/services" className="group inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-brand-red">
                    {textes["atelier.services.lien"]}
                    <span className="material-symbols-outlined text-[15px] transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true">arrow_forward</span>
                  </Link>
                </div>
              </Reveal>

              <div className="atelier-services-grid mt-8 grid gap-4 md:grid-cols-3">
                {domaines.map((domaine, index) => (
                  <Reveal key={domaine.id} delay={index * 90} speed="snappy" className="h-full">
                    <Link
                      to={domaine.lien}
                      className={`atelier-service-card group flex h-full flex-col rounded-template border ${filet} bg-white p-6 transition-[transform,border-color,box-shadow] duration-300 hover:-translate-y-1 hover:border-brand-red hover:shadow-[0_18px_40px_-28px_rgba(23,26,28,0.55)]`}
                    >
                      <span className="flex h-12 w-12 items-center justify-center rounded-template border border-[color:var(--at-line)] bg-[color:var(--at-paper)] text-brand-red transition-transform duration-300 group-hover:-rotate-3 group-hover:scale-105" aria-hidden="true">
                        <span className="material-symbols-outlined text-[23px]">{domaine.icone}</span>
                      </span>
                      <h3 className="mt-4 font-heading text-xl font-bold text-text-primary transition-colors duration-200 group-hover:text-brand-red">
                        {domaine.titre}
                      </h3>
                      <p className="mt-2 flex-1 text-sm leading-6 text-text-secondary">{domaine.description}</p>
                      <span className="mt-4 inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-brand-red">
                        {textes["atelier.services.plus"]}
                        <span className="material-symbols-outlined text-[16px] transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true">arrow_forward</span>
                      </span>
                    </Link>
                  </Reveal>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ── Parc en fiches horizontales ────────────────────────────────────── */}
        {catalogueActif && (
          <section className="border-b-2 border-[color:var(--at-line)] bg-[color:var(--at-paper)] px-5 py-16 md:px-10">
            <div className="mx-auto max-w-[86rem]">
              <Reveal>
                <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <div className="flex items-center gap-3">
                      <span className="line-reveal h-px w-8 bg-brand-red" aria-hidden="true" />
                      <p className={kicker}>{textes["atelier.parc.kicker"]}</p>
                    </div>
                    <h2 className="mt-2 font-heading text-3xl font-extrabold tracking-[-0.025em] text-text-primary md:text-4xl">
                      {textes["atelier.parc.titre"]}
                    </h2>
                  </div>

                  <div className="flex flex-wrap gap-2" role="tablist" aria-label="Type de véhicule">
                    {onglets.map((valeur) => (
                      <button
                        key={valeur}
                        type="button"
                        role="tab"
                        aria-selected={ongletEffectif === valeur}
                        onClick={() => setOnglet(valeur)}
                       className={`min-h-11 rounded-template border px-4 py-2 text-[11px] font-bold uppercase tracking-[0.1em] transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--at-ink)] ${
                          ongletEffectif === valeur
                            ? "border-[color:var(--at-ink)] bg-[color:var(--at-ink)] text-[color:var(--at-paper)]"
                            : "border-[color:var(--at-line)] bg-white text-text-secondary hover:border-brand-red hover:text-brand-red"
                        }`}
                      >
                        {valeur}
                      </button>
                    ))}
                  </div>
                </div>
              </Reveal>

              {vedettes.length === 0 ? (
                <Reveal>
                  <p className={`mt-8 rounded-template border border-dashed ${filet} bg-white p-8 text-center text-sm text-text-secondary`}>
                    {textes["atelier.parc.vide"]}
                  </p>
                </Reveal>
              ) : (
                <div key={ongletEffectif} className="atelier-featured-grid mt-8 grid gap-5 xl:grid-cols-2">
                  {vedettes.map((vehicule, index) => (
                    <Reveal key={vehicule.id} delay={index * 70} speed="snappy" className="h-full">
                      <article
                        className={`atelier-vehicle-card group grid h-full overflow-hidden rounded-template border border-l-2 border-transparent ${filet} bg-white transition-colors duration-300 hover:border-l-brand-red hover:border-r-brand-red/50 hover:border-t-brand-red/50 hover:border-b-brand-red/50 md:grid-cols-[minmax(220px,0.38fr)_minmax(0,0.62fr)]`}
                      >
                        <div className="relative aspect-[16/10] overflow-hidden md:aspect-auto md:min-h-[220px]">
                          <img
                            src={vehicule.image}
                            alt={`${vehicule.marque} ${vehicule.model}`}
                            className="h-full w-full object-cover"
                            loading="lazy"
                            decoding="async"
                          />
                        </div>
                        <div className="flex min-w-0 flex-col p-5 sm:p-6">
                          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-text-muted">
                            {vehicule.service} · {vehicule.annee}
                          </p>
                          <h3 className="mt-2 font-heading text-2xl font-bold leading-tight text-text-primary transition-colors duration-200 group-hover:text-brand-red md:text-3xl">
                            {vehicule.marque} {vehicule.model}
                          </h3>
                          <p className="mt-2 text-sm leading-6 text-text-secondary">
                            {vehicule.carburant} · {vehicule.transmission} · {vehicule.places}
                          </p>

                          <div className="mt-auto flex flex-wrap items-end justify-between gap-4 pt-6">
                            {afficherPrix && (
                              <div>
                                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-text-muted">
                                  {vehicule.service === "Location" ? textes["atelier.parc.tarifLocation"] : textes["atelier.parc.prix"]}
                                </p>
                                <p className="mt-1 font-heading text-xl font-extrabold tabular-nums text-text-primary md:text-2xl">{vehicule.prix}</p>
                              </div>
                            )}
                            <button
                              type="button"
                              onClick={() => setVehiculeActif(vehicule)}
                              className="group/btn inline-flex min-h-11 items-center gap-2 bg-[color:var(--at-ink)] px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[color:var(--at-paper)] transition-colors duration-200 hover:bg-brand-red focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--at-ink)]"
                            >
                              {textes["atelier.parc.fiche"]}
                              <span className="material-symbols-outlined text-[14px] transition-transform duration-200 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" aria-hidden="true">arrow_outward</span>
                            </button>
                          </div>
                        </div>
                      </article>
                    </Reveal>
                  ))}
                </div>
              )}

              <Reveal delay={120}>
                <div className="mt-8 flex flex-wrap gap-2">
                  {pages.vente && (
                    <Link to="/vente" className="group inline-flex items-center gap-2 bg-brand-red px-5 py-3 text-[11px] font-bold uppercase tracking-[0.12em] text-white transition-colors duration-200 hover:bg-brand-red-dark">
                      {textes["atelier.parc.venteLien"]}
                      <span className="material-symbols-outlined text-[15px] transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true">arrow_forward</span>
                    </Link>
                  )}
                  {pages.location && (
                    <Link to="/location" className="border-2 border-[color:var(--at-ink)] px-5 py-3 text-[11px] font-bold uppercase tracking-[0.12em] text-text-primary transition-colors duration-200 hover:bg-[color:var(--at-ink)] hover:text-[color:var(--at-paper)]">
                      {textes["atelier.parc.locationLien"]}
                    </Link>
                  )}
                </div>
              </Reveal>
            </div>
          </section>
        )}

        {/* ── Méthode en registre ────────────────────────────────────── */}
        <section className="border-b-2 border-[color:var(--at-line)] bg-white px-5 py-16 md:px-10">
          <div className="mx-auto grid max-w-[86rem] gap-10 lg:grid-cols-[0.9fr_1.1fr]">
            <Reveal>
              <div>
                <div className="flex items-center gap-3">
                  <span className="line-reveal h-px w-8 bg-brand-red" aria-hidden="true" />
                  <p className={kicker}>{textes["atelier.methode.kicker"]}</p>
                </div>
                <h2 className="mt-2 font-heading text-3xl font-extrabold tracking-[-0.025em] text-text-primary md:text-4xl">
                  {textes["atelier.methode.titre"]}
                </h2>
                <p className="mt-3 max-w-md text-sm leading-6 text-text-secondary">
                  {textes["atelier.methode.description"]}
                </p>
              </div>
            </Reveal>

            <div>
              {engagements.map((valeur, index) => (
                <Reveal key={valeur.id} delay={index * 80} speed="snappy" variant="right">
                  <div className={`group grid grid-cols-[40px_1fr] gap-4 border-t ${filet} py-5`}>
                    <span className="material-symbols-outlined text-[24px] text-brand-red transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:scale-110" aria-hidden="true">{valeur.icone}</span>
                    <div>
                      <h3 className="font-heading text-lg font-bold text-text-primary">{valeur.titre}</h3>
                      <p className="mt-1 text-sm leading-6 text-text-secondary">{valeur.description}</p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <Reveal>
          <SectionChiffres />
        </Reveal>

        {/* ── Témoignages en cartes ──────────────────────────────────── */}
        {temoignages.length > 0 && (
          <section className={`border-b-2 ${filet} px-5 py-16 md:px-10`}>
            <div className="mx-auto max-w-[86rem]">
              <Reveal>
                <div className="max-w-2xl">
                  <div className="flex items-center gap-3">
                    <span className="line-reveal h-px w-8 bg-brand-red" aria-hidden="true" />
                    <p className={kicker}>{textes["atelier.temoignages.kicker"]}</p>
                  </div>
                  <h2 className="mt-2 font-heading text-3xl font-extrabold tracking-[-0.025em] text-text-primary md:text-4xl">
                    {textes["atelier.temoignages.titre"]}
                  </h2>
                </div>
              </Reveal>

              <div className="mt-8 grid gap-4 md:grid-cols-3">
                {temoignages.map((avis, index) => (
                  <Reveal key={avis.id} delay={index * 100} speed="snappy" className="h-full">
                    <figure className={`group flex h-full flex-col rounded-template border-l-4 border-brand-red border-y border-r ${filet} bg-white p-6 transition-colors duration-300 hover:border-l-brand-red-dark`}>
                      <blockquote className="flex-1 text-sm leading-6 text-text-secondary">
                        « {avis.message} »
                      </blockquote>
                      <figcaption className="mt-5 flex items-center gap-3 border-t border-[color:var(--at-line)] pt-4">
                        <span className="flex h-10 w-10 items-center justify-center bg-[color:var(--at-ink)] text-[11px] font-bold text-[color:var(--at-paper)] transition-colors duration-300 group-hover:bg-brand-red" aria-hidden="true">
                          {avis.initiales}
                        </span>
                        <div>
                          <p className="text-sm font-bold text-text-primary">{avis.nom}</p>
                          <p className="text-[11px] uppercase tracking-[0.1em] text-text-muted">{textes["atelier.temoignages.verifie"]}</p>
                        </div>
                      </figcaption>
                    </figure>
                  </Reveal>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ── CTA ────────────────────────────────────────────────────── */}
        <section className="relative overflow-hidden bg-[color:var(--at-ink)] px-5 py-14 text-[color:var(--at-paper)] md:px-10">
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.07] animate-stripe-drift"
            style={{
              backgroundImage:
                "repeating-linear-gradient(45deg, currentColor 0 1px, transparent 1px 24px)",
            }}
            aria-hidden="true"
          />
          <Reveal>
            <div className="relative mx-auto flex max-w-[86rem] flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-brand-red">{textes["atelier.cta.kicker"]}</p>
                <h2 className="mt-2 max-w-2xl font-heading text-3xl font-extrabold leading-[1.05] tracking-[-0.025em] md:text-5xl">
                  {textes["atelier.cta.titre"]}
                </h2>
                <p className="mt-3 max-w-xl text-sm leading-6 text-white/60">
                  {textes["atelier.cta.description"]}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link to="/contact" className="group inline-flex items-center gap-2 rounded-template bg-brand-red px-5 py-3.5 text-[11px] font-bold uppercase tracking-[0.14em] text-white transition-colors duration-200 hover:bg-brand-red-dark">
                  {textes["atelier.cta.contact"]}
                  <span className="material-symbols-outlined text-[15px] transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true">arrow_forward</span>
                </Link>
                {pages.services && (
                  <Link to="/services" className="rounded-template border border-white/25 px-5 py-3.5 text-[11px] font-bold uppercase tracking-[0.14em] text-white/80 transition-colors duration-200 hover:border-white hover:text-white">
                    {textes["atelier.cta.services"]}
                  </Link>
                )}
              </div>
            </div>
          </Reveal>
        </section>
      </main>

      {vehiculeActif && (
        <VehicleModal vehicule={vehiculeActif} onClose={() => setVehiculeActif(null)} />
      )}
    </>
  );
}
