import { lazy, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import './styles/tokens.css';
import './styles/base.css';
import './styles/social.css';
import './styles/experiences.css';
import './styles/phase-two.css';
import './styles/access.css';
import { platforms, routes } from './config/brand';
import { SocialProvider } from './context/SocialContext';
import Shell from './layouts/Shell';
import Gente from './apps/gente';
import { AccessLayout, Welcome, Login, Register, Recover } from './apps/acceso';
import { RequireSession, OpenDemo } from './apps/acceso/guards';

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
          <Route element={<AccessLayout />}>
            <Route path={routes.welcome} element={<Welcome />} />
            <Route path={routes.login} element={<Login />} />
            <Route path={routes.register} element={<Register />} />
            <Route path={routes.recover} element={<Recover />} />
          </Route>
          <Route path={routes.demo} element={<OpenDemo />} />
          <Route element={<RequireSession />}>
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
            </Route>
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </SocialProvider>
  </HashRouter>,
);
