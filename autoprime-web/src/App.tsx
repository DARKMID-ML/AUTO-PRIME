import { lazy, Suspense, useEffect, type ReactNode } from 'react'
import { Routes, Route, Outlet, Navigate, useLocation } from 'react-router-dom'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import BandeauConsentement from './components/BandeauConsentement'
import { suivrePage } from './config/analytics'
import Accueil from "./pages/Accueil"
import Contact from './pages/Contact'
import Services from './pages/Services.tsx'
import ServiceDetail from './pages/ServiceDetail'
import Vente from './pages/Vente'
import Location from './pages/Location'
import Transit from './pages/Transit'
import MesDemandes from './pages/MesDemandes'
import VehiculeDetails from './pages/VehiculeDetails'
import PagePersonnalisee from './pages/PagePersonnalisee'
import PageContenuSupplementaire from './components/PageContenuSupplementaire'
import { estDev, useSession, verifierSession } from './config/auth'
import { usePages, type ClePage } from './config/pages'

// Espace d'administration : chargé à la demande (code-splitting). Le visiteur
// du site public ne télécharge jamais le code de l'admin ni les écrans de
// configuration. `AdminLayout` reste eager car c'est l'enveloppe de la garde.
import AdminLayout from './pages/admin/AdminLayout'
const AdminConnexion = lazy(() => import('./pages/admin/AdminConnexion'))
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'))
const AdminVehicules = lazy(() => import('./pages/admin/AdminVehicules'))
const AdminLocation = lazy(() => import('./pages/admin/AdminLocation'))
const AdminDemandes = lazy(() => import('./pages/admin/AdminDemandes'))
const AdminMessages = lazy(() => import('./pages/admin/AdminMessages'))
const AdminDevis = lazy(() => import('./pages/admin/AdminDevis'))
const AdminAppearance = lazy(() => import('./pages/admin/AdminAppearance'))
const AdminEntreprise = lazy(() => import('./pages/admin/AdminEntreprise'))
const AdminParametres = lazy(() => import('./pages/admin/AdminParametres'))
const AdminComptes = lazy(() => import('./pages/admin/AdminComptes'))
const AdminSiteContent = lazy(() => import('./pages/admin/AdminSiteContent'))
const AdminServicePageEditor = lazy(() => import('./pages/admin/AdminServicePageEditor'))

// Indicateur discret pendant le chargement d'un écran admin.
function ChargementAdmin() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center text-text-muted">
      <span className="material-symbols-outlined animate-spin text-3xl" aria-hidden="true">progress_activity</span>
      <span className="ml-2 text-sm">Chargement…</span>
    </div>
  )
}

// Layout du site public : Navbar + page + Footer
function PublicLayout() {
  const { pathname } = useLocation()

  return (
    <>
      <Navbar />
      <div key={pathname} className="public-route-motion">
        <Outlet />
      </div>
      <Footer />
    </>
  )
}

// Pages vues PostHog : une par changement de route (le site est une SPA).
function SuiviNavigation() {
  const { pathname } = useLocation()
  useEffect(() => {
    suivrePage(pathname)
  }, [pathname])
  return null
}

// Le bandeau de consentement ne s'affiche que sur le site public.
function BandeauSite() {
  const { pathname } = useLocation()
  if (pathname.startsWith('/admin')) return null
  return <BandeauConsentement />
}

// Écrans de configuration du site : réservés au compte technique `dev`.
function RouteDev({ children }: { children: ReactNode }) {
  const session = useSession()
  if (!session) return <Navigate to="/admin/connexion" replace />
  if (!estDev(session)) return <Navigate to="/admin" replace />
  return <>{children}</>
}

// Écrans de gestion : interdits au rôle vendeur.
function RouteAdmin({ children }: { children: ReactNode }) {
  const session = useSession()
  if (!session) return <Navigate to="/admin/connexion" replace />
  if (session.role === "vendeur") return <Navigate to="/admin" replace />
  return <>{children}</>
}

// Une page désactivée pour le client n'est pas accessible par URL directe.
function PageActive({ page, children }: { page: ClePage; children: ReactNode }) {
  const pages = usePages()
  if (!pages[page]) return <Navigate to="/" replace />
  return <>{children}</>
}

export default function App() {
  // Au démarrage : invalide une session dont le jeton n'est plus reconnu
  // (API redémarrée, jeton expiré). Serveur éteint → session conservée.
  useEffect(() => {
    void verifierSession()
  }, [])

  return (
    <>
      <SuiviNavigation />
      <BandeauSite />
      <Routes>
        {/* ===== Site public ===== */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<PageContenuSupplementaire page="accueil"><Accueil /></PageContenuSupplementaire>} />
          <Route path="/vente" element={<PageActive page="vente"><PageContenuSupplementaire page="vente"><Vente /></PageContenuSupplementaire></PageActive>} />
          <Route path="/location" element={<PageActive page="location"><PageContenuSupplementaire page="location"><Location /></PageContenuSupplementaire></PageActive>} />
          <Route path="/transit" element={<PageActive page="transit"><PageContenuSupplementaire page="transit"><Transit /></PageContenuSupplementaire></PageActive>} />
          <Route path="/contact" element={<PageContenuSupplementaire page="contact"><Contact /></PageContenuSupplementaire>} />
          <Route path="/services" element={<PageActive page="services"><PageContenuSupplementaire page="services"><Services /></PageContenuSupplementaire></PageActive>} />
          <Route path="/services/:id" element={<PageActive page="services"><ServiceDetail /></PageActive>} />
          <Route path="/page/:slug" element={<PagePersonnalisee />} />
          <Route path="/mes-demandes" element={<PageActive page="mes-demandes"><PageContenuSupplementaire page="mes-demandes"><MesDemandes /></PageContenuSupplementaire></PageActive>} />
          <Route path="/vehicule/:id" element={<PageContenuSupplementaire page="vehicule"><VehiculeDetails /></PageContenuSupplementaire>} />
        </Route>

        {/* ===== Connexion admin (hors layout protégé) ===== */}
        <Route
          path="/admin/connexion"
          element={<Suspense fallback={<ChargementAdmin />}><AdminConnexion /></Suspense>}
        />

        {/* ===== Espace d'administration du site ===== */}
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Suspense fallback={<ChargementAdmin />}><AdminDashboard /></Suspense>} />
          <Route path="vehicules" element={<Suspense fallback={<ChargementAdmin />}><AdminVehicules /></Suspense>} />
          <Route path="location" element={<RouteAdmin><Suspense fallback={<ChargementAdmin />}><AdminLocation /></Suspense></RouteAdmin>} />
          <Route path="demandes" element={<Suspense fallback={<ChargementAdmin />}><AdminDemandes /></Suspense>} />
          <Route path="messages" element={<Suspense fallback={<ChargementAdmin />}><AdminMessages /></Suspense>} />
          <Route path="devis" element={<Suspense fallback={<ChargementAdmin />}><AdminDevis /></Suspense>} />
          <Route path="parametres" element={<Suspense fallback={<ChargementAdmin />}><AdminParametres /></Suspense>} />
          <Route path="comptes" element={<RouteDev><Suspense fallback={<ChargementAdmin />}><AdminComptes /></Suspense></RouteDev>} />
          {/* Configuration du site : compte technique `dev` uniquement. */}
          <Route path="apparence" element={<RouteDev><Suspense fallback={<ChargementAdmin />}><AdminAppearance /></Suspense></RouteDev>} />
          <Route path="entreprise" element={<RouteDev><Suspense fallback={<ChargementAdmin />}><AdminEntreprise /></Suspense></RouteDev>} />
          <Route path="contenu" element={<Navigate to="/admin/site" replace />} />
          <Route path="site" element={<RouteDev><Suspense fallback={<ChargementAdmin />}><AdminSiteContent /></Suspense></RouteDev>} />
          <Route path="site/services/:serviceId/page" element={<RouteDev><Suspense fallback={<ChargementAdmin />}><AdminServicePageEditor /></Suspense></RouteDev>} />
          <Route path="pages" element={<Navigate to="/admin/site?vue=pages" replace />} />
          <Route path="services" element={<Navigate to="/admin/site?vue=services" replace />} />
        </Route>
      </Routes>
    </>
  )
}
