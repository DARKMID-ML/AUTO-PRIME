import { useEffect } from "react"
import { Link, useParams } from "react-router-dom"
import { useAdminServices } from "@/config/contenu"
import ServicePageSections from "@/components/ServicePageSections"
import { largeurPageService } from "@/config/servicePageLayout"

export default function ServiceDetail() {
  const { id } = useParams()
  const services = useAdminServices()
  const idService = Number(id)
  const service = Number.isSafeInteger(idService)
    ? services.find((item) => item.id === idService)
    : undefined
  const titreService = service?.titre

  useEffect(() => {
    document.title = titreService ? `${titreService} — AutoPrime` : "Service introuvable — AutoPrime"
  }, [titreService])

  if (!service || service.creerPage === false) {
    return (
      <main className="mobile-content-page mobile-content-page--unavailable min-h-[60vh] px-4 py-20">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-semibold text-brand-red">Service indisponible</p>
          <h1 className="mt-3 text-3xl font-bold text-text-primary">Cette page n’existe pas</h1>
          <p className="mt-4 text-text-secondary">
            Le service a peut-être été retiré ou sa page de présentation a été désactivée.
          </p>
          <Link
            to="/services"
            className="mt-8 inline-flex items-center gap-2 rounded-template bg-brand-red px-5 py-3 font-semibold text-white transition-colors hover:bg-brand-red-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-red"
          >
            <span className="material-symbols-outlined text-lg" aria-hidden="true">arrow_back</span>
            Retour aux services
          </Link>
        </div>
      </main>
    )
  }

  const descriptionDetaillee = service.descriptionDetaillee?.trim()
  const couleur = service.couleur || "bg-brand-red"
  const icone = service.icone || "directions_car"
  const largeur = largeurPageService(service.pageLayout)
  const presentation = descriptionDetaillee && (
    <section className="px-4 py-14 md:px-8 lg:py-20">
      <div className={`mx-auto grid ${largeur} gap-10 lg:grid-cols-[minmax(0,1fr)_18rem] lg:gap-16`}>
        <article className="max-w-3xl">
          <h2 className="text-2xl font-bold text-text-primary md:text-3xl">À propos de ce service</h2>
          <p className="mt-5 whitespace-pre-line text-base leading-8 text-text-secondary md:text-lg">
            {descriptionDetaillee}
          </p>
        </article>

        <aside className="h-fit border-l-4 border-brand-red bg-brand-light p-6">
          <h2 className="text-lg font-bold text-text-primary">Un besoin concernant ce service ?</h2>
          <p className="mt-2 text-sm leading-relaxed text-text-secondary">
            Contacte notre équipe pour discuter de ta demande.
          </p>
          <Link
            to="/contact"
            className="mt-5 inline-flex items-center gap-2 font-semibold text-brand-red transition-colors hover:text-brand-red-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-red"
          >
            Nous contacter
            <span className="material-symbols-outlined text-lg" aria-hidden="true">arrow_forward</span>
          </Link>
        </aside>
      </div>
    </section>
  )

  return (
    <main className="mobile-content-page mobile-service-detail">
      <section className="relative overflow-hidden bg-brand-blue-dark text-white">
        <div className="mx-auto max-w-7xl px-4 py-10 md:px-8 lg:px-16 lg:py-16">
          <Link
            to="/services"
            className="inline-flex items-center gap-2 text-sm font-medium text-white/80 transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
          >
            <span className="material-symbols-outlined text-lg" aria-hidden="true">arrow_back</span>
            Tous les services
          </Link>

          <div className="mt-10 grid items-center gap-10 md:grid-cols-[minmax(0,1fr)_minmax(15rem,0.65fr)] lg:mt-14 lg:gap-16">
            <div className="max-w-3xl">
              <p className="text-sm font-semibold text-white/70">Service AutoPrime</p>
              <h1 className="mt-4 text-4xl font-extrabold leading-tight md:text-5xl lg:text-6xl">
                {service.titre}
              </h1>
              <p className="mt-6 max-w-2xl text-lg leading-relaxed text-white/80">
                {service.description}
              </p>
              <Link
                to="/contact"
                className="mt-8 inline-flex items-center gap-2 rounded-template bg-brand-red px-6 py-3.5 font-bold text-white transition-colors hover:bg-brand-red-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                Parler de ce service
                <span className="material-symbols-outlined text-lg" aria-hidden="true">arrow_forward</span>
              </Link>
            </div>

            <div className={`${couleur} flex aspect-square max-h-80 items-center justify-center rounded-template`} aria-hidden="true">
              <span className="material-symbols-outlined text-white" style={{ fontSize: "clamp(5rem, 16vw, 10rem)" }}>
                {icone}
              </span>
            </div>
          </div>
        </div>
      </section>

      {service.detailPosition !== "after" && presentation}
      <ServicePageSections sections={service.pageSections} layout={service.pageLayout} />
      {service.detailPosition === "after" && presentation}
    </main>
  )
}
