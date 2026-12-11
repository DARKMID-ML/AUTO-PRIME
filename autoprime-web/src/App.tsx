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
const AdminServices = lazy(() => import('./pages/admin/AdminServices'))
const AdminAppearance = lazy(() => import('./pages/admin/AdminAppearance'))
const AdminEntreprise = lazy(() => import('./pages/admin/AdminEntreprise'))
const AdminContenu = lazy(() => import('./pages/admin/AdminContenu'))
const AdminParametres = lazy(() => import('./pages/admin/AdminParametres'))
const AdminComptes = lazy(() => import('./pages/admin/AdminComptes'))
const AdminPages = lazy(() => import('./pages/admin/AdminPages'))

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
  return (
    <>
      <Navbar />
      <Outlet />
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
          <Route path="/" element={<Accueil />} />
          <Route path="/vente" element={<PageActive page="vente"><Vente /></PageActive>} />
          <Route path="/location" element={<PageActive page="location"><Location /></PageActive>} />
          <Route path="/transit" element={<PageActive page="transit"><Transit /></PageActive>} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/services" element={<PageActive page="services"><Services /></PageActive>} />
          <Route path="/services/:id" element={<PageActive page="services"><ServiceDetail /></PageActive>} />
          <Route path="/mes-demandes" element={<PageActive page="mes-demandes"><MesDemandes /></PageActive>} />
          <Route path="/vehicule/:id" element={<VehiculeDetails />} />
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
          <Route path="contenu" element={<RouteDev><Suspense fallback={<ChargementAdmin />}><AdminContenu /></Suspense></RouteDev>} />
          <Route path="pages" element={<RouteDev><Suspense fallback={<ChargementAdmin />}><AdminPages /></Suspense></RouteDev>} />
          <Route path="services" element={<RouteDev><Suspense fallback={<ChargementAdmin />}><AdminServices /></Suspense></RouteDev>} />
        </Route>
      </Routes>
    </>
  )
}
