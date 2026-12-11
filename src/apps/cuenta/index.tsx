import {
  ArrowRight,
  Ban,
  Camera,
  MapPin,
  MessageCircle,
  Moon,
  Settings2,
  Shield,
  UserPlus,
  WifiOff,
} from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { asset, brand, platforms, routes } from '../../config/brand';
import { regionName, regions } from '../../config/regions';
import { useSocial } from '../../context/SocialContext';
import { PostCard } from '../../components/PostCard';
import { Avatar, Empty, Media } from '../../components/ui';
import type { Person } from '../../types';

function RegionFields({
  value,
  change,
}: {
  value: Pick<Person, 'region' | 'commune'>;
  change: (value: Pick<Person, 'region' | 'commune'>) => void;
}) {
  const communes =
    regions.find((region) => region.id === value.region)?.communes || [];
  return (
    <div className="form-columns">
      <label>
        Región
        <select
          aria-label="Región"
          value={value.region}
          onChange={(event) =>
            change({ region: event.target.value, commune: '' })
          }
        >
          <option value="">Sin seleccionar</option>
          {regions.map((region) => (
            <option key={region.id} value={region.id}>
              {region.name}
            </option>
          ))}
        </select>
      </label>
      <label>
        Comuna
        <select
          aria-label="Comuna"
          disabled={!value.region}
          value={value.commune}
          onChange={(event) =>
            change({ region: value.region, commune: event.target.value })
          }
        >
          <option value="">Sin seleccionar</option>
          {communes.map((commune) => (
            <option key={commune}>{commune}</option>
          ))}
        </select>
      </label>
    </div>
  );
}

export function Profile() {
  const { id = 'yo' } = useParams();
  const social = useSocial();
  const [tab, setTab] = useState('posts');
  const profile =
    id === 'yo'
      ? social.signedIn
        ? social.user
        : undefined
      : social.visiblePeople.find((person) => person.id === id);
  const own = id === 'yo';
  const posts = social
    .feed(undefined, '', false)
    .filter((post) => post.author === id);
  const images = posts.filter((post) => post.image);
  if (!profile)
    return (
      <div className="account-page">
        <Empty>Este perfil no está disponible.</Empty>
      </div>
    );
  return (
    <div className="account-page">
      <section className="panel profile-card">
        <div className="profile-banner">
          <Media
            image={profile.region === '12' ? 'paine' : 'valparaiso'}
            alt="Paisaje de portada"
          />
        </div>
        <div className="profile-body">
          <Avatar person={profile} size={84} />
          <div className="profile-actions">
            {own ? (
              <Link
                className="secondary"
                to={social.signedIn ? routes.settings : routes.login}
              >
                <Settings2 size={16} />{' '}
                {social.signedIn ? 'Editar perfil' : 'Ingresar'}
              </Link>
            ) : (
              <>
                <button
                  className="primary"
                  aria-pressed={social.following.includes(id)}
                  onClick={() =>
                    social.signedIn
                      ? social.follow(id)
                      : social.setToast('Ingresa para seguir personas')
                  }
                >
                  <UserPlus size={17} />
                  {social.following.includes(id) ? 'Siguiendo' : 'Seguir'}
                </button>
                <Link
                  className="secondary"
                  to={platforms.alo.path + '?chat=' + id}
                >
                  <MessageCircle size={17} /> Mensaje
                </Link>
              </>
            )}
          </div>
          <h1>{profile.name}</h1>
          <p className="muted">@{profile.handle}</p>
          <p>{profile.bio || 'Sin biografía.'}</p>
          <div className="profile-meta">
            <span>
              <MapPin size={16} />{' '}
              {profile.commune ? profile.commune + ', ' : ''}
              {regionName(profile.region)}
            </span>
            <span>
              {own
                ? social.following.length + ' siguiendo'
                : Number(social.following.includes(id)) +
                  ' seguidores en esta demo'}
            </span>
          </div>
        </div>
      </section>
      <div className="inline-tabs">
        <button
          aria-pressed={tab === 'posts'}
          className={tab === 'posts' ? 'active' : ''}
          onClick={() => setTab('posts')}
        >
          Publicaciones
        </button>
        <button
          aria-pressed={tab === 'photos'}
          className={tab === 'photos' ? 'active' : ''}
          onClick={() => setTab('photos')}
        >
          <Camera size={17} /> Fotografías
        </button>
      </div>
      {tab === 'posts' ? (
        <div className="post-list">
          {posts.map((post) => (
            <PostCard post={post} key={post.id} />
          ))}
          {!posts.length && <Empty>Aún no hay publicaciones.</Empty>}
        </div>
      ) : (
        <div className="photo-grid">
          {images.map((post) => (
            <div key={post.id}>
              <Media image={post.image!} alt={post.alt || ''} />
              <Link
                className="grid-link"
                aria-label={'Abrir publicación: ' + post.alt}
                to={platforms[post.stream].path + '?publicacion=' + post.id}
              >
                <Camera size={17} />
              </Link>
            </div>
          ))}
          {!images.length && <Empty>Aún no hay fotografías.</Empty>}
        </div>
      )}
    </div>
  );
}

export function Settings() {
  const social = useSocial();
  const [draft, setDraft] = useState(social.user);
  const navigate = useNavigate();
  function save(event: FormEvent) {
    event.preventDefault();
    if (!draft.name.trim() || !draft.handle.trim()) return;
    social.setUser({
      ...draft,
      name: draft.name.trim(),
      handle: draft.handle.trim(),
      bio: draft.bio.trim(),
    });
    social.setToast('Perfil actualizado');
  }
  return (
    <div className="account-page">
      <div className="page-title">
        <div>
          <span className="app-title-icon">
            <Settings2 size={23} />
          </span>
          <h1>Centro de cuentas</h1>
          <p>Cuenta {brand.name}</p>
        </div>
        <Link className="secondary" to={routes.privacy}>
          <Shield size={17} /> Privacidad
        </Link>
      </div>
      {social.signedIn ? (
        <form className="panel settings-panel form-stack" onSubmit={save}>
          <h2>Perfil personal</h2>
          <div className="avatar-edit">
            <Avatar person={draft} size={53} />
            <label>
              Avatar
              <select
                value={draft.avatar || ''}
                onChange={(event) =>
                  setDraft({ ...draft, avatar: event.target.value })
                }
              >
                <option value="">Iniciales</option>
                {Array.from({ length: 9 }, (_, index) => (
                  <option key={index} value={'avatar-' + (index + 1)}>
                    Retrato {index + 1}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="form-columns">
            <label>
              Nombre
              <input
                required
                maxLength={45}
                value={draft.name}
                onChange={(event) =>
                  setDraft({ ...draft, name: event.target.value })
                }
              />
            </label>
            <label>
              Usuario
              <input
                pattern="[a-zA-Z0-9_.]+"
                required
                maxLength={25}
                value={draft.handle}
                onChange={(event) =>
                  setDraft({ ...draft, handle: event.target.value })
                }
              />
            </label>
          </div>
          <RegionFields
            value={draft}
            change={(value) => setDraft({ ...draft, ...value })}
          />
          <label>
            Biografía
            <textarea
              rows={3}
              maxLength={180}
              value={draft.bio}
              onChange={(event) =>
                setDraft({ ...draft, bio: event.target.value })
              }
            />
          </label>
          <button className="primary">Guardar perfil</button>
        </form>
      ) : (
        <div className="panel prompt">
          <Link to={routes.login}>Ingresa para editar tu perfil</Link>
        </div>
      )}
      <section className="panel settings-panel form-stack">
        <h2>Preferencias</h2>
        <label className="setting-row">
          <Moon size={19} />
          <span>Modo oscuro</span>
          <input
            type="checkbox"
            checked={social.theme === 'dark'}
            onChange={(event) =>
              social.setTheme(event.target.checked ? 'dark' : 'light')
            }
          />
        </label>
        <label className="setting-row">
          <WifiOff size={19} />
          <span>
            Ahorro de datos
            <small>Carga las fotos grandes solo cuando las abras.</small>
          </span>
          <input
            type="checkbox"
            checked={social.dataSaver}
            onChange={(event) => social.setDataSaver(event.target.checked)}
          />
        </label>
      </section>
      <section className="panel settings-panel form-stack">
        <h2>Sesión de demostración</h2>
        <p>
          Las cuatro experiencias comparten el perfil guardado en este
          navegador.
        </p>
        {social.signedIn ? (
          <button
            className="secondary"
            onClick={() => {
              social.setSignedIn(false);
              navigate(routes.login);
            }}
          >
            Cerrar sesión demo
          </button>
        ) : (
          <Link className="primary" to={routes.login}>
            Ingresar
          </Link>
        )}
      </section>
    </div>
  );
}

export function Privacy() {
  const social = useSocial();
  if (!social.signedIn)
    return (
      <div className="account-page">
        <div className="panel prompt">
          <Link to={routes.login}>Ingresa para administrar tu privacidad</Link>
        </div>
      </div>
    );
  return (
    <div className="account-page">
      <div className="page-title">
        <div>
          <span className="app-title-icon">
            <Shield size={23} />
          </span>
          <h1>Privacidad</h1>
        </div>
        <Link className="secondary" to={routes.settings}>
          Centro de cuentas
        </Link>
      </div>
      <section className="panel settings-panel form-stack">
        <h2>Preferencias del perfil</h2>
        <label className="setting-row">
          <Shield size={19} />
          <span>
            Perfil privado (preferencia de demo)
            <small>
              Se guarda localmente para una futura implementación con cuentas
              reales.
            </small>
          </span>
          <input
            type="checkbox"
            checked={social.privateProfile}
            onChange={(event) => social.setPrivateProfile(event.target.checked)}
          />
        </label>
      </section>
      <section className="panel settings-panel form-stack">
        <h2>Usuarios bloqueados</h2>
        {social.blocked.map((id) => (
          <div key={id} className="setting-row">
            <Ban size={17} />
            <span>{social.person(id).name}</span>
            <button className="secondary" onClick={() => social.block(id)}>
              Desbloquear
            </button>
          </div>
        ))}
        {!social.blocked.length && <p>No tienes usuarios bloqueados.</p>}
      </section>
      <section className="panel settings-panel form-stack">
        <h2>Denuncias simuladas</h2>
        <p>Registros locales: {social.reports.length}.</p>
      </section>
    </div>
  );
}

export function Auth({ register = false }: { register?: boolean }) {
  const social = useSocial();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [handle, setHandle] = useState('');
  const [territory, setTerritory] = useState({ region: '', commune: '' });
  function enter(event: FormEvent) {
    event.preventDefault();
    if (register) {
      if (!name.trim() || !handle.trim()) return;
      social.register({
        id: 'yo',
        name: name.trim(),
        handle: handle.trim(),
        bio: '',
        ...territory,
      });
    } else {
      social.setSignedIn(true);
    }
    navigate('/');
  }
  return (
    <div className="auth-page">
      <section className="panel auth-panel">
        <img src={asset('marca.svg')} alt="" width="48" height="48" />
        <h1>{register ? 'Crear cuenta demo' : 'Ingresar a ConectandoChile'}</h1>
        <p>
          Sesión simulada para las cuatro experiencias. Usa nombres ficticios.
          {register
            ? 'El registro reemplaza la cuenta local y empieza sin sus interacciones.'
            : 'La demo guarda el perfil en este navegador y no requiere contraseña.'}
        </p>
        <form className="form-stack" onSubmit={enter}>
          {register ? (
            <>
              <label>
                Nombre ficticio
                <input
                  required
                  value={name}
                  maxLength={45}
                  onChange={(event) => setName(event.target.value)}
                />
              </label>
              <label>
                Nombre de usuario
                <input
                  required
                  value={handle}
                  pattern="[a-zA-Z0-9_.]+"
                  maxLength={25}
                  onChange={(event) => setHandle(event.target.value)}
                />
              </label>
              <RegionFields value={territory} change={setTerritory} />
            </>
          ) : (
            <div className="account-demo">
              <Avatar person={social.user} />
              <span>
                {social.user.name}
                <small>@{social.user.handle}</small>
              </span>
            </div>
          )}
          <button className="primary">
            {register
              ? 'Crear cuenta de demostración'
              : 'Entrar con la cuenta demo'}{' '}
            <ArrowRight size={17} />
          </button>
        </form>
        <Link to={register ? routes.login : routes.register}>
          {register ? 'Ya tengo una cuenta demo' : 'Crear un perfil ficticio'}
        </Link>
      </section>
    </div>
  );
}
