import { lazy, StrictMode, Suspense, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Navigate, Routes, Route } from 'react-router-dom'
import { Analytics } from '@vercel/analytics/react'
import './index.css'
import { LegacyRackRedirect } from './components/LegacyRedirects'
import { RouteSeo } from './components/RouteSeo'
import { ScrollToTop } from './components/ScrollToTop'
import { InstallAppPrompt } from './components/InstallAppPrompt'
import { AppTabBar } from './components/AppTabBar'
import { AppRouteFallback, FirstRouteLoaded } from './components/AppRouteFallback'
import { IS_APP_MODE } from './lib/appMode'
import { RecommendationLoadingScreen, RecommendationTransitionProvider } from './components/RecommendationTransition'

const App = lazy(() => import('./App.tsx'))
const OceanLanding = lazy(() => import('./components/OceanLanding'))
const PrivacyPage = lazy(() =>
  import('./pages/PrivacyPage').then((module) => ({
    default: module.PrivacyPage,
  })),
)
const CityHomePage = lazy(() => import('./pages/CityHomePage'))
const AuthLayout = lazy(() => import('./components/AuthLayout'))
const AppAuthGate = lazy(() => import('./components/AppAuthGate'))
const RequireLogin = lazy(() => import('./components/RequireLogin'))
const LoginPage = lazy(() => import('./pages/LoginPage').then((module) => ({ default: module.LoginPage })))
const AuthActionPage = lazy(() => import('./pages/AuthActionPage').then((module) => ({ default: module.AuthActionPage })))
const SpotsAdminPage = lazy(() => import('./admin/SpotsAdminPage').then((module) => ({ default: module.SpotsAdminPage })))
const SubmitSpotPage = lazy(() => import('./pages/SubmitSpotPage'))
const BusinessPage = lazy(() => import('./pages/BusinessPage'))
const SunsetPage = lazy(() => import('./pages/SunsetPage'))
const PlanBuilderPage = lazy(() => import('./pages/PlanBuilderPage'))
const RoutesPage = lazy(() => import('./pages/RoutesPage'))
const EventsPage = lazy(() => import('./pages/EventsPage'))
const ClubPage = lazy(() => import('./pages/ClubPage'))
const RecapPage = lazy(() => import('./recap/RecapPage'))
// Expande Bruuk queda fuera del bundle hasta configurar sus keys.
const MuseumRoutePage = lazy(() =>
  import('./pages/MuseumRoutePage').then((module) => ({ default: module.MuseumRoutePage })),
)
const RadarPage = lazy(() =>
  import('./pages/RadarPage').then((module) => ({ default: module.RadarPage })),
)
const RadarCabanasPage = lazy(() =>
  import('./pages/RadarCabanasPage').then((module) => ({ default: module.RadarCabanasPage })),
)
const RadarMazRoutePage = lazy(() =>
  import('./pages/RadarMazRoutePage').then((module) => ({ default: module.RadarMazRoutePage })),
)

const isMuseumMicrosite = window.location.hostname.toLowerCase() === 'museos.bruuk.space'

const routeFallback = IS_APP_MODE ? <AppRouteFallback /> : <RecommendationLoadingScreen />

// Necesario para que el navegador ofrezca "Agregar a inicio" y para abrir sin conexión.
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch((error) => console.error('Service worker:', error))
  })
}

// En el modo app todo pasa por el login; en el navegador no se carga Firebase Auth.
function AppShellGate({ children }: { children: ReactNode }) {
  return IS_APP_MODE ? <AppAuthGate>{children}</AppAuthGate> : <>{children}</>
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <RecommendationTransitionProvider>
        <RouteSeo />
        <ScrollToTop />
        <InstallAppPrompt />
        <Suspense fallback={routeFallback}>
          <AppShellGate>
          <Routes>
          <Route path="/" element={isMuseumMicrosite ? <MuseumRoutePage /> : IS_APP_MODE ? <Navigate to="/guadalajara/spots" replace /> : <App />} />
          <Route path="/descubrir" element={<Navigate to="/guadalajara" replace />} />
          <Route path="/descubrir/:city" element={<Navigate to="/guadalajara" replace />} />
          <Route path="/privacidad" element={<PrivacyPage />} />
          {/* Sólo por enlace directo: ningún link en la web ni en la app */}
          <Route path="/negocios" element={<BusinessPage />} />
          <Route element={<AuthLayout />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/auth/action" element={<AuthActionPage />} />
            <Route path="/admin/spots" element={<SpotsAdminPage />} />
          </Route>
          <Route path="/lleva-bruuk" element={<Navigate to="/sube-un-spot" replace />} />
          <Route path="/radar" element={<Navigate to="/guadalajara/senales" replace />} />
          <Route path="/rack/lugares" element={<LegacyRackRedirect />} />
          <Route path="/planes" element={<Navigate to="/guadalajara" replace />} />
          <Route path="/planes/:slug" element={<Navigate to="/guadalajara" replace />} />
          <Route path="/para-lugares" element={<Navigate to="/guadalajara" replace />} />
          <Route path="/admin/eventos" element={<Navigate to="/guadalajara" replace />} />
          {/* Pública: el video se arma en el navegador, las fotos no salen del teléfono.
              Por ahora Momentos es el recap; el camino de recuerdos (src/momentos) queda sin ruta. */}
          <Route path="/recap" element={<RecapPage />} />
          <Route path="/momentos" element={<RecapPage />} />
          <Route path="/:city/spots" element={<OceanLanding />} />
          {/* Rack vuelve a ser la tienda de Javi (repo aparte): sus lugares viven en el feed, filtro Vintage.
              src/rack/RackPlaces.tsx se queda en el código sin ruta. */}
          <Route path="/:city/rack" element={<Navigate to="/guadalajara/spots?cat=vintage" replace />} />
          {/* Públicas: el club de cine se comparte en videos y el registro no pide cuenta */}
          <Route path="/:city/eventos" element={<EventsPage />} />
          <Route path="/:city/clubes/:slug" element={<ClubPage />} />
          {/* Pública: los planes compartidos por WhatsApp abren sin pedir cuenta */}
          <Route path="/:city/rutas" element={<RoutesPage />} />
          <Route path="/:city/planes" element={<Navigate to="/guadalajara/senales" replace />} />
          <Route path="/:city/planes/:slug" element={<Navigate to="/guadalajara" replace />} />
          {/* El feed, rutas, recap y clubes son libres en la web; lo demás pide iniciar sesión */}
          <Route element={<RequireLogin />}>
            <Route path="/sube-un-spot" element={<SubmitSpotPage />} />
            <Route path="/radar/museo-cabanas-cafe-redescubrimiento" element={<RadarCabanasPage />} />
            <Route path="/radar/maz-desayuno-cafe-zapopan" element={<RadarMazRoutePage />} />
            <Route path="/guadalajara/ruta-museos" element={<MuseumRoutePage />} />
            <Route path="/guadalajara/atardeceres" element={<SunsetPage />} />
            <Route path="/:city/arma-tu-plan" element={<PlanBuilderPage />} />
            <Route path="/:city/senales" element={<RadarPage />} />
          </Route>
          <Route path="/:city" element={<CityHomePage />} />
          </Routes>
          {IS_APP_MODE && <FirstRouteLoaded />}
          <AppTabBar />
          </AppShellGate>
        </Suspense>
      </RecommendationTransitionProvider>
    </BrowserRouter>
    <Analytics />
  </StrictMode>,
)
