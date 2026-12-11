import { lazy, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import '@fontsource-variable/manrope';
import '@fontsource-variable/outfit';
import './styles/base.css';
import './styles/social.css';
import './styles/experiences.css';
import { platforms, routes } from './config/brand';
import { SocialProvider } from './context/SocialContext';
import Shell from './layouts/Shell';
import Gente from './apps/gente';

const Directory = lazy(() => import('./apps/gente/Directory'));
const Fotogenicos = lazy(() => import('./apps/fotogenicos'));
const Copucha = lazy(() => import('./apps/copucha'));
const Alo = lazy(() => import('./apps/alo'));
const Explora = lazy(() => import('./apps/regiones'));
const Profile = lazy(() =>
  import('./apps/cuenta').then((module) => ({ default: module.Profile })),
);
const Settings = lazy(() =>
  import('./apps/cuenta').then((module) => ({ default: module.Settings })),
);
const Privacy = lazy(() =>
  import('./apps/cuenta').then((module) => ({ default: module.Privacy })),
);
const Auth = lazy(() =>
  import('./apps/cuenta').then((module) => ({ default: module.Auth })),
);

createRoot(document.getElementById('root')!).render(
  <HashRouter>
    <SocialProvider>
      <Suspense
        fallback={
          <div className="route-loading" role="status">
            Cargando…
          </div>
        }
      >
        <Routes>
          <Route element={<Shell />}>
            <Route index element={<Gente />} />
            <Route
              path={routes.directory + '/:section'}
              element={<Directory />}
            />
            <Route
              path={platforms.fotogenicos.path}
              element={<Fotogenicos />}
            />
            <Route path={platforms.copucha.path} element={<Copucha />} />
            <Route path={platforms.alo.path} element={<Alo />} />
            <Route path={platforms.regiones.path} element={<Explora />} />
            <Route path={routes.profile + '/:id'} element={<Profile />} />
            <Route path={routes.settings} element={<Settings />} />
            <Route path={routes.privacy} element={<Privacy />} />
            <Route path={routes.login} element={<Auth key="login" />} />
            <Route
              path={routes.register}
              element={<Auth key="registration" register />}
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </Suspense>
    </SocialProvider>
  </HashRouter>,
);
