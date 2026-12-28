import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import ServicePageSections from "@/components/ServicePageSections";
import { imagePageValide, usePagesPersonnalisees } from "@/config/pagesPersonnalisees";
import { largeurPageService } from "@/config/servicePageLayout";

export default function PagePersonnalisee() {
  const { slug } = useParams();
  const pages = usePagesPersonnalisees();
  const page = pages.find((item) => item.slug === slug && item.publiee);

  useEffect(() => {
    document.title = page ? `${page.titre} — AutoPrime` : "Page introuvable — AutoPrime";
  }, [page]);

  if (!page) {
    return (
      <main className="mobile-content-page mobile-content-page--unavailable min-h-[60vh] px-4 py-20">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-semibold text-brand-red">Page indisponible</p>
          <h1 className="mt-3 font-heading text-3xl font-bold text-text-primary">Cette page n’existe pas</h1>
          <p className="mt-4 text-text-secondary">Elle a peut-être été dépubliée ou son adresse a changé.</p>
          <Link to="/" className="mt-8 inline-flex rounded-template bg-brand-red px-5 py-3 font-semibold text-white hover:bg-brand-red-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-red">
            Retour à l’accueil
          </Link>
        </div>
      </main>
    );
  }

  const largeur = largeurPageService(page.pageLayout);
  const afficherImage = imagePageValide(page.imageUrl);

  return (
    <main className="mobile-content-page mobile-custom-page">
      <header className="relative overflow-hidden bg-brand-blue-dark text-white">
        {afficherImage && (
          <img src={page.imageUrl.trim()} alt="" className="absolute inset-0 h-full w-full object-cover opacity-25" />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-brand-blue-dark via-brand-blue-dark/95 to-brand-blue-dark/65" aria-hidden="true" />
        <div className={`relative mx-auto grid ${largeur} gap-8 px-4 py-16 md:px-8 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-center lg:py-24`}>
          <div>
            {page.surtitre && <p className="text-sm font-semibold text-white/70">{page.surtitre}</p>}
            <h1 className="mt-3 max-w-4xl font-heading text-4xl font-extrabold leading-tight md:text-5xl lg:text-6xl">{page.titre}</h1>
            {page.chapeau && <p className="mt-6 max-w-3xl text-lg leading-relaxed text-white/80">{page.chapeau}</p>}
          </div>
          {afficherImage && (
            <img src={page.imageUrl.trim()} alt="" className="hidden max-h-72 w-full rounded-template border border-white/15 object-cover shadow-xl lg:block" />
          )}
        </div>
      </header>
      <ServicePageSections sections={page.sections} layout={page.pageLayout} />
    </main>
  );
}
