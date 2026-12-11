import { ArrowLeft, ArrowRight, Eye, EyeOff, Moon, Sun } from 'lucide-react';
import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type FormEvent,
} from 'react';
import {
  Link,
  Navigate,
  Outlet,
  useLocation,
  useNavigate,
} from 'react-router-dom';
import { PlatformMark } from '../../components/PlatformMark';
import { RegionFields } from '../../components/RegionFields';
import { Avatar, Media } from '../../components/ui';
import { asset, brand, platforms, routes } from '../../config/brand';
import { useSocial } from '../../context/SocialContext';
import {
  accessDestination,
  matchesDemoAccount,
  reservedEmail,
  validDemoPassword,
  validHandle,
} from '../../services/access';

const experiences = [
  platforms.gente,
  platforms.fotogenicos,
  platforms.copucha,
  platforms.alo,
];

function Signature() {
  return (
    <span className="access-brand">
      <img src={asset('marca.svg')} alt="" width="40" height="40" />
      {brand.name}
    </span>
  );
}

export function AccessLayout() {
  const { theme, setTheme } = useSocial();
  const location = useLocation();
  const content = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
    content.current?.querySelector('h1')?.focus({ preventScroll: true });
  }, [location.pathname]);

  return (
    <div className="app access-shell">
      <header className="access-header">
        <Link
          to={routes.welcome}
          state={location.state}
          aria-label="ConectandoChile, inicio"
        >
          <Signature />
        </Link>
        <button
          type="button"
          className="icon-button access-theme"
          aria-label={
            theme === 'dark' ? 'Activar modo claro' : 'Activar modo oscuro'
          }
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
        >
          {theme === 'dark' ? <Sun size={21} /> : <Moon size={21} />}
        </button>
      </header>
      <main className="access-layout" ref={content}>
        <figure className="access-landscape">
          <Media
            image="hero"
            alt="Valle cordillerano de la Patagonia chilena al atardecer"
            eager
          />
          <div className="access-landscape-copy">
            <img src={asset('marca.svg')} alt="" width="56" height="56" />
            <p>
              16 regiones.
              <br />
              Una comunidad.
            </p>
          </div>
          <figcaption>Patagonia chilena</figcaption>
        </figure>
        <section className="access-content">
          <Outlet />
        </section>
      </main>
    </div>
  );
}

function PlatformChoices({ onSelect }: { onSelect?: (path: string) => void }) {
  return (
    <ul
      className="access-platforms"
      aria-label="Aplicaciones de ConectandoChile"
    >
      {experiences.map(({ name, path, symbol, color }) => (
        <li key={path} style={{ '--space-accent': color } as CSSProperties}>
          {onSelect ? (
            <button type="button" onClick={() => onSelect(path)}>
              <span>
                <PlatformMark symbol={symbol} size={23} />
                {name}
              </span>
              <ArrowRight size={16} />
            </button>
          ) : (
            <span>
              <PlatformMark symbol={symbol} size={23} />
              {name}
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}

function BackLink({
  to = routes.welcome,
  children = 'Volver al inicio',
}: {
  to?: string;
  children?: string;
}) {
  const { state } = useLocation();
  return (
    <Link className="access-back" to={to} state={state}>
      <ArrowLeft size={16} />
      {children}
    </Link>
  );
}

export function Welcome() {
  const { signedIn } = useSocial();
  const { state } = useLocation();
  if (signedIn)
    return <Navigate to={accessDestination(state?.returnTo)} replace />;

  return (
    <div className="access-card welcome-card">
      <div className="access-title">
        <h1 tabIndex={-1}>
          Bienvenido a<br />
          <span>ConectandoChile</span>
        </h1>
        <p>
          Comparte, conversa y descubre Chile con una cuenta para las cuatro
          aplicaciones.
        </p>
      </div>
      <PlatformChoices />
      <div className="access-actions">
        <Link className="primary access-cta" to={routes.login} state={state}>
          Iniciar sesión <ArrowRight size={18} />
        </Link>
        <Link
          className="secondary access-cta"
          to={routes.register}
          state={state}
        >
          Crear cuenta
        </Link>
        <Link className="access-demo-link" to={routes.demo} state={state}>
          Explorar demo <ArrowRight size={17} />
        </Link>
      </div>
      <p className="access-note">
        Esta es una demostración. Usa datos ficticios y una contraseña de
        ejemplo.
      </p>
    </div>
  );
}

function PasswordField({
  value,
  onChange,
  error,
  disabled,
}: {
  value: string;
  onChange: (value: string) => void;
  error?: string;
  disabled?: boolean;
}) {
  const [visible, setVisible] = useState(false);
  const id = useId();
  return (
    <div className="access-field">
      <label htmlFor={id}>Contraseña</label>
      <div className="access-password">
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          autoComplete="new-password"
          required
          maxLength={96}
          placeholder="Contraseña ficticia"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          aria-invalid={Boolean(error)}
          aria-describedby={id + '-hint'}
          disabled={disabled}
        />
        <button
          type="button"
          className="icon-button"
          aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
          aria-pressed={visible}
          onClick={() => setVisible(!visible)}
          disabled={disabled}
        >
          {visible ? <EyeOff size={19} /> : <Eye size={19} />}
        </button>
      </div>
      <small id={id + '-hint'} className={error ? 'access-error' : undefined}>
        {error || 'Usa al menos 8 caracteres ficticios.'}
      </small>
    </div>
  );
}

function useSimulation() {
  const [busy, setBusy] = useState<'submit' | 'google' | null>(null);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  function start(kind: NonNullable<typeof busy>, action: () => void) {
    if (timer.current !== undefined) return;
    setBusy(kind);
    timer.current = window.setTimeout(() => {
      timer.current = undefined;
      setBusy(null);
      action();
    }, 360);
  }
  return { busy, start };
}

export function Login() {
  const { accountHandle, signIn } = useSocial();
  const navigate = useNavigate();
  const { state } = useLocation();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(false);
  const [errors, setErrors] = useState<{
    identifier?: string;
    password?: string;
  }>({});
  const { busy, start } = useSimulation();

  function submit(event: FormEvent) {
    event.preventDefault();
    const name = identifier.trim();
    const next: typeof errors = {};
    if (!name) next.identifier = 'Escribe tu usuario o correo de ejemplo.';
    else if (name.replace(/^@/, '').includes('@') && !reservedEmail(name))
      next.identifier =
        'Usa un correo ficticio de example.com, example.net o example.org.';
    if (!validDemoPassword(password))
      next.password = 'Escribe al menos 8 caracteres ficticios.';
    setErrors(next);
    if (Object.keys(next).length) return;
    const matches = matchesDemoAccount(name, accountHandle);
    setPassword('');
    start('submit', () => {
      if (!matches) {
        setErrors({
          identifier:
            'El usuario no corresponde al perfil local. Revisa el nombre o explora la demo.',
        });
        return;
      }
      signIn(remember);
      navigate(accessDestination(state?.returnTo), { replace: true });
    });
  }

  return (
    <div className="access-card">
      <BackLink />
      <div className="access-title">
        <h1 tabIndex={-1}>Iniciar sesión</h1>
        <p>Entra con el usuario de tu perfil local o su alias de ejemplo.</p>
      </div>
      <form
        className="access-form"
        noValidate
        autoComplete="off"
        onSubmit={submit}
        aria-busy={Boolean(busy)}
      >
        <div className="access-field">
          <label htmlFor="access-identifier">
            Correo electrónico o nombre de usuario
          </label>
          <input
            id="access-identifier"
            type="text"
            value={identifier}
            placeholder={
              '@' + accountHandle + ' o ' + accountHandle + '@example.com'
            }
            onChange={(event) => {
              setIdentifier(event.target.value);
              setErrors({});
            }}
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            maxLength={100}
            aria-invalid={Boolean(errors.identifier)}
            aria-describedby="access-identifier-note"
            disabled={Boolean(busy)}
            required
          />
          <small
            id="access-identifier-note"
            className={errors.identifier ? 'access-error' : undefined}
          >
            {errors.identifier ||
              'Usa el alias usuario@example.com o tu nombre de usuario.'}
          </small>
        </div>
        <PasswordField
          value={password}
          onChange={(value) => {
            setPassword(value);
            setErrors({});
          }}
          error={errors.password}
          disabled={Boolean(busy)}
        />
        <div className="access-options">
          <label className="access-check">
            <input
              type="checkbox"
              checked={remember}
              disabled={Boolean(busy)}
              onChange={(event) => setRemember(event.target.checked)}
            />{' '}
            Recordar sesión
          </label>
          <Link to={routes.recover} state={state}>
            Recuperar contraseña
          </Link>
        </div>
        {Object.keys(errors).length > 0 && (
          <span className="sr-only" role="alert">
            {Object.values(errors).join(' ')}
          </span>
        )}
        <button className="primary access-cta" disabled={Boolean(busy)}>
          {busy === 'submit' ? 'Iniciando sesión…' : 'Iniciar sesión'}{' '}
          <ArrowRight size={18} />
        </button>
      </form>
      <div className="access-alternative">
        <button
          className="secondary access-cta"
          disabled={Boolean(busy)}
          onClick={() => {
            setPassword('');
            start('google', () =>
              navigate(routes.demo, { state, replace: true }),
            );
          }}
        >
          {busy === 'google'
            ? 'Abriendo la demo…'
            : 'Continuar con Google (simulado)'}
        </button>
        <p>
          La contraseña sirve para probar el formulario. Google simulado abre el
          perfil público de la demo.
        </p>
      </div>
      <p className="access-note">
        ¿Primera vez?{' '}
        <Link to={routes.register} state={state}>
          Crear cuenta ficticia
        </Link>
      </p>
    </div>
  );
}

export function Recover() {
  const { state } = useLocation();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const { busy, start } = useSimulation();

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!reservedEmail(email)) {
      setError('Escribe un correo de ejemplo, como usuario@example.com.');
      return;
    }
    setError('');
    setEmail('');
    start('submit', () => setDone(true));
  }

  return (
    <div className="access-card">
      <BackLink to={routes.login}>Volver a iniciar sesión</BackLink>
      <div className="access-title">
        <h1 tabIndex={-1}>Recuperar contraseña</h1>
        <p>
          Prueba el flujo con un correo ficticio. La recuperación es simulada.
        </p>
      </div>
      {done ? (
        <>
          <p className="access-confirm" role="status">
            Solicitud simulada completada. Puedes volver a iniciar sesión con tu
            usuario y una contraseña de ejemplo de al menos 8 caracteres.
          </p>
          <Link className="primary access-cta" to={routes.login} state={state}>
            Ir a iniciar sesión <ArrowRight size={18} />
          </Link>
        </>
      ) : (
        <form
          className="access-form"
          onSubmit={submit}
          noValidate
          autoComplete="off"
          aria-busy={Boolean(busy)}
        >
          <div className="access-field">
            <label htmlFor="recover-email">Correo electrónico ficticio</label>
            <input
              id="recover-email"
              type="email"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                setError('');
              }}
              placeholder="usuario@example.com"
              autoComplete="off"
              disabled={Boolean(busy)}
              required
              aria-invalid={Boolean(error)}
              aria-describedby={error ? 'recover-error' : undefined}
            />
            {error && (
              <small className="access-error" id="recover-error" role="alert">
                {error}
              </small>
            )}
          </div>
          <button className="primary access-cta" disabled={Boolean(busy)}>
            {busy ? 'Preparando solicitud…' : 'Simular recuperación'}{' '}
            <ArrowRight size={18} />
          </button>
        </form>
      )}
    </div>
  );
}

const stepTitles = [
  'Crea tu cuenta',
  'Completa tu perfil',
  'Elige tu territorio',
  'Tu perfil está listo',
];
const stepLabels = ['Cuenta', 'Perfil', 'Territorio', 'Bienvenida'];

export function Register() {
  const { register } = useSocial();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [handle, setHandle] = useState('');
  const [avatar, setAvatar] = useState('');
  const [territory, setTerritory] = useState({ region: '', commune: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const heading = useRef<HTMLHeadingElement>(null);
  useLayoutEffect(() => {
    heading.current?.focus({ preventScroll: true });
  }, [step]);

  function advance(event: FormEvent) {
    event.preventDefault();
    const next: typeof errors = {};
    if (step === 0) {
      if (name.trim().length < 2)
        next.name = 'Escribe un nombre ficticio de al menos 2 caracteres.';
      if (!reservedEmail(email))
        next.email =
          'Usa una dirección de example.com, example.net o example.org.';
      if (!validDemoPassword(password))
        next.password = 'Escribe al menos 8 caracteres ficticios.';
    }
    if (step === 1 && !validHandle(handle))
      next.handle =
        'Usa 3–25 letras, números, puntos o guiones bajos. Empieza con una letra o número.';
    setErrors(next);
    if (Object.keys(next).length) return;
    if (step === 0) {
      setEmail('');
      setPassword('');
    }
    setStep(step + 1);
  }

  function begin(path: string) {
    register({
      id: 'yo',
      name: name.trim(),
      handle: handle.trim().toLowerCase(),
      avatar: avatar || undefined,
      bio: '',
      ...territory,
    });
    navigate(path, { replace: true });
  }

  return (
    <div className="access-card register-card">
      <BackLink />
      <ol className="access-steps" aria-label="Pasos del registro">
        {stepLabels.map((label, index) => (
          <li
            key={label}
            aria-current={step === index ? 'step' : undefined}
            className={index <= step ? 'reached' : undefined}
          >
            <span>{index + 1}</span>
            {label}
          </li>
        ))}
      </ol>
      <div className="access-title">
        <h1 tabIndex={-1} ref={heading}>
          {stepTitles[step]}
        </h1>
        <p>
          {
            [
              'Usa datos ficticios. Este registro reemplaza el perfil local anterior.',
              'Elige cómo quieres aparecer en las cuatro aplicaciones.',
              'La ubicación es opcional y sirve para filtrar las publicaciones.',
              'Elige por dónde empezar. Tu sesión funciona en todo el ecosistema.',
            ][step]
          }
        </p>
      </div>
      {step === 3 ? (
        <>
          <div className="access-profile">
            <Avatar person={{ name, avatar: avatar || undefined }} size={48} />
            <span>
              <strong>{name}</strong>
              <small>@{handle}</small>
            </span>
          </div>
          <PlatformChoices onSelect={begin} />
          <button
            className="access-back"
            type="button"
            onClick={() => setStep(2)}
          >
            <ArrowLeft size={16} /> Atrás
          </button>
        </>
      ) : (
        <form
          className="access-form"
          noValidate
          autoComplete="off"
          onSubmit={advance}
        >
          {step === 0 && (
            <>
              <div className="access-field">
                <label htmlFor="register-name">Nombre ficticio</label>
                <input
                  id="register-name"
                  value={name}
                  maxLength={45}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Ej. Sofía Rojas"
                  required
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={
                    errors.name ? 'register-name-error' : undefined
                  }
                />
                {errors.name && (
                  <small id="register-name-error" className="access-error">
                    {errors.name}
                  </small>
                )}
              </div>
              <div className="access-field">
                <label htmlFor="register-email">
                  Correo electrónico ficticio
                </label>
                <input
                  id="register-email"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="sofia@example.com"
                  autoComplete="off"
                  maxLength={100}
                  required
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby="register-email-note"
                />
                <small
                  id="register-email-note"
                  className={errors.email ? 'access-error' : undefined}
                >
                  {errors.email ||
                    'Solo para este paso. Después podrás entrar con tu usuario.'}
                </small>
              </div>
              <PasswordField
                value={password}
                onChange={setPassword}
                error={errors.password}
              />
            </>
          )}
          {step === 1 && (
            <>
              <div className="access-field">
                <label htmlFor="register-handle">Nombre de usuario</label>
                <input
                  id="register-handle"
                  value={handle}
                  maxLength={25}
                  onChange={(event) => setHandle(event.target.value)}
                  placeholder="sofia.rojas"
                  autoCapitalize="none"
                  spellCheck={false}
                  required
                  aria-invalid={Boolean(errors.handle)}
                  aria-describedby="register-handle-note"
                />
                <small
                  id="register-handle-note"
                  className={errors.handle ? 'access-error' : undefined}
                >
                  {errors.handle ||
                    (validHandle(handle)
                      ? 'Tu alias de acceso será ' +
                        handle.trim().toLowerCase() +
                        '@example.com.'
                      : 'Este usuario será tu identificador de acceso.')}
                </small>
              </div>
              <fieldset className="access-portraits">
                <legend>
                  Foto de perfil <span>Opcional</span>
                </legend>
                <small>
                  Selecciona un retrato ficticio o usa tus iniciales.
                </small>
                <div className="access-portrait-grid">
                  {[
                    '',
                    ...Array.from(
                      { length: 9 },
                      (_, index) => 'avatar-' + (index + 1),
                    ),
                  ].map((image, index) => (
                    <label
                      key={image}
                      title={image ? 'Retrato ' + index : 'Usar iniciales'}
                    >
                      <input
                        type="radio"
                        name="portrait"
                        value={image}
                        checked={avatar === image}
                        onChange={() => setAvatar(image)}
                        aria-label={
                          image ? 'Retrato ' + index : 'Usar iniciales'
                        }
                      />
                      <Avatar
                        person={{ name, avatar: image || undefined }}
                        size={43}
                      />
                    </label>
                  ))}
                </div>
              </fieldset>
            </>
          )}
          {step === 2 && (
            <RegionFields value={territory} change={setTerritory} />
          )}
          {Object.keys(errors).length > 0 && (
            <span className="sr-only" role="alert">
              {Object.values(errors).join(' ')}
            </span>
          )}
          <div className="access-register-actions">
            {step > 0 && (
              <button
                type="button"
                className="secondary"
                onClick={() => {
                  setErrors({});
                  setStep(step - 1);
                }}
              >
                Atrás
              </button>
            )}
            <button className="primary access-cta">
              {step === 2 ? 'Completar registro' : 'Continuar'}{' '}
              <ArrowRight size={18} />
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
