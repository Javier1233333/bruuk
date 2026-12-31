import { lazy, StrictMode, Suspense } from 'react'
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
import { ES_MICROSITIO_CINE, ES_MICROSITIO_MUSEOS, IS_APP_MODE } from './lib/appMode'
import { RecommendationLoadingScreen, RecommendationTransitionProvider } from './components/RecommendationTransition'

const App = lazy(() => import('./App.tsx'))
const OceanLanding = lazy(() => import('./components/OceanLanding'))
const PrivacyPage = lazy(() =>
  import('./pages/PrivacyPage').then((module) => ({
    default: module.PrivacyPage,
  })),
)
const AuthLayout = lazy(() => import('./components/AuthLayout'))
const LoginPage = lazy(() => import('./pages/LoginPage').then((module) => ({ default: module.LoginPage })))
const AuthActionPage = lazy(() => import('./pages/AuthActionPage').then((module) => ({ default: module.AuthActionPage })))
const SpotsAdminPage = lazy(() => import('./admin/SpotsAdminPage').then((module) => ({ default: module.SpotsAdminPage })))
const SubmitSpotPage = lazy(() => import('./pages/SubmitSpotPage'))
const BusinessPage = lazy(() => import('./pages/BusinessPage'))
const CinePage = lazy(() => import('./pages/CinePage'))
const SunsetPage = lazy(() => import('./pages/SunsetPage'))
const PlanBuilderPage = lazy(() => import('./pages/PlanBuilderPage'))
const RoutesPage = lazy(() => import('./pages/RoutesPage'))
const EventsPage = lazy(() => import('./pages/EventsPage'))
const ClubPage = lazy(() => import('./pages/ClubPage'))
const ClubsPage = lazy(() => import('./pages/ClubsPage'))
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

const isMuseumMicrosite = ES_MICROSITIO_MUSEOS

const routeFallback = IS_APP_MODE ? <AppRouteFallback /> : <RecommendationLoadingScreen />

// Necesario para que el navegador ofrezca "Agregar a inicio" y para abrir sin conexión.
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch((error) => console.error('Service worker:', error))
  })
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <RecommendationTransitionProvider>
        <RouteSeo />
        <ScrollToTop />
        <InstallAppPrompt />
        <Suspense fallback={routeFallback}>
          <Routes>
          <Route path="/" element={ES_MICROSITIO_CINE ? <CinePage /> : isMuseumMicrosite ? <MuseumRoutePage /> : IS_APP_MODE ? <Navigate to="/guadalajara/spots" replace /> : <App />} />
          <Route path="/descubrir" element={<Navigate to="/guadalajara" replace />} />
          <Route path="/descubrir/:city" element={<Navigate to="/guadalajara" replace />} />
          <Route path="/privacidad" element={<PrivacyPage />} />
          {/* Guía de cine: vive en cine.bruuk.space; /cine sólo para probar (sin links en Bruuk) */}
          <Route path="/cine" element={<CinePage />} />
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
          {/* Recap y Momentos se quitaron de Bruuk (src/recap y src/momentos quedan sin ruta):
              los links ya compartidos llevan al feed. */}
          <Route path="/recap" element={<Navigate to="/guadalajara/spots" replace />} />
          <Route path="/momentos" element={<Navigate to="/guadalajara/spots" replace />} />
          <Route path="/:city/spots" element={<OceanLanding />} />
          {/* Rack vuelve a ser la tienda de Javi (repo aparte): sus lugares viven en el feed, filtro Vintage.
              src/rack/RackPlaces.tsx se queda en el código sin ruta. */}
          <Route path="/:city/rack" element={<Navigate to="/guadalajara/spots?cat=vintage" replace />} />
          {/* Públicas: el club de cine se comparte en videos y el registro no pide cuenta */}
          <Route path="/:city/eventos" element={<EventsPage />} />
          <Route path="/:city/clubes" element={<ClubsPage />} />
          <Route path="/:city/clubes/:slug" element={<ClubPage />} />
          {/* Pública: los planes compartidos por WhatsApp abren sin pedir cuenta */}
          <Route path="/:city/rutas" element={<RoutesPage />} />
          <Route path="/:city/planes" element={<Navigate to="/guadalajara/senales" replace />} />
          <Route path="/:city/planes/:slug" element={<Navigate to="/guadalajara" replace />} />
          {/* Bruuk ya no pide cuenta: todo es libre. /login queda sólo para el panel de admin. */}
          <Route path="/sube-un-spot" element={<SubmitSpotPage />} />
          <Route path="/radar/museo-cabanas-cafe-redescubrimiento" element={<RadarCabanasPage />} />
          <Route path="/radar/maz-desayuno-cafe-zapopan" element={<RadarMazRoutePage />} />
          <Route path="/guadalajara/ruta-museos" element={<MuseumRoutePage />} />
          <Route path="/guadalajara/atardeceres" element={<SunsetPage />} />
          <Route path="/:city/arma-tu-plan" element={<PlanBuilderPage />} />
          <Route path="/:city/senales" element={<RadarPage />} />
          {/* Sin pantalla de secciones: entrar a la ciudad lleva directo al feed (CityHomePage queda sin ruta) */}
          <Route path="/:city" element={<Navigate to="/guadalajara/spots" replace />} />
          </Routes>
          {IS_APP_MODE && <FirstRouteLoaded />}
          <AppTabBar />
        </Suspense>
      </RecommendationTransitionProvider>
    </BrowserRouter>
    <Analytics />
  </StrictMode>,
)
