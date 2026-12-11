import { useEffect } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { routes } from '../../config/brand';
import { useSocial } from '../../context/SocialContext';
import { accessDestination } from '../../services/access';

export function RequireSession() {
  const { signedIn } = useSocial();
  const { pathname, search } = useLocation();
  return signedIn ? (
    <Outlet />
  ) : (
    <Navigate
      to={routes.welcome}
      state={{ returnTo: pathname + search }}
      replace
    />
  );
}

export function OpenDemo() {
  const { demoMode, exploreDemo } = useSocial();
  const { state } = useLocation();
  useEffect(() => {
    if (!demoMode) exploreDemo();
  }, [demoMode, exploreDemo]);
  return demoMode ? (
    <Navigate to={accessDestination(state?.returnTo)} replace />
  ) : (
    <div className="route-loading" role="status">
      Abriendo la demo…
    </div>
  );
}
