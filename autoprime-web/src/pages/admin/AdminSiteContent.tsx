import { useSearchParams } from "react-router-dom"
import AdminPages from "@/pages/admin/AdminPages"
import AdminServices from "@/pages/admin/AdminServices"
import AdminSiteTexts from "@/pages/admin/AdminSiteTexts"

type Vue = "services" | "pages" | "textes"

export default function AdminSiteContent() {
  const [searchParams, setSearchParams] = useSearchParams()
  const vueParam = searchParams.get("vue")
  const vue: Vue = vueParam === "pages" || vueParam === "textes" ? vueParam : "services"

  function changerVue(nouvelleVue: Vue) {
    setSearchParams({ vue: nouvelleVue }, { preventScrollReset: true })
  }

  return (
    <div className="space-y-6">
      <header>
        <p className="text-sm font-semibold text-brand-red">Configuration du site</p>
        <h1 className="mt-1 font-heading text-2xl font-extrabold text-text-primary md:text-3xl">
          Pages et services
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-text-secondary">
          Gérez les services, les pages et les textes éditoriaux du site depuis un seul endroit.
        </p>
      </header>

      <div role="tablist" aria-label="Contenus du site" className="flex flex-wrap gap-2 border-b border-border-light">
        <button
          id="onglet-services"
          type="button"
          role="tab"
          aria-selected={vue === "services"}
          aria-controls="panneau-contenu-site"
          onClick={() => changerVue("services")}
          className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-red ${vue === "services" ? "border-brand-red text-brand-red" : "border-transparent text-text-secondary hover:border-border-standard hover:text-text-primary"}`}
        >
          <span className="material-symbols-outlined text-[19px]" aria-hidden="true">handyman</span>
          Services
        </button>
        <button
          id="onglet-pages"
          type="button"
          role="tab"
          aria-selected={vue === "pages"}
          aria-controls="panneau-contenu-site"
          onClick={() => changerVue("pages")}
          className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-red ${vue === "pages" ? "border-brand-red text-brand-red" : "border-transparent text-text-secondary hover:border-border-standard hover:text-text-primary"}`}
        >
          <span className="material-symbols-outlined text-[19px]" aria-hidden="true">article</span>
          Pages du site
        </button>
        <button
          id="onglet-textes"
          type="button"
          role="tab"
          aria-selected={vue === "textes"}
          aria-controls="panneau-contenu-site"
          onClick={() => changerVue("textes")}
          className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-red ${vue === "textes" ? "border-brand-red text-brand-red" : "border-transparent text-text-secondary hover:border-border-standard hover:text-text-primary"}`}
        >
          <span className="material-symbols-outlined text-[19px]" aria-hidden="true">edit_note</span>
          Textes des pages
        </button>
      </div>

      <section id="panneau-contenu-site" role="tabpanel" aria-labelledby={vue === "services" ? "onglet-services" : vue === "pages" ? "onglet-pages" : "onglet-textes"}>
        {vue === "services" ? <AdminServices compact /> : vue === "pages" ? <AdminPages compact /> : <AdminSiteTexts />}
      </section>
    </div>
  )
}
