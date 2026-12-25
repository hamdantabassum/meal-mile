import { useEffect, useState } from 'react';
import { store } from './lib/store.js';
import { AREAS } from './lib/geo.js';
import { lang, switchLanguage, t } from './lib/i18n.js';
import { waLink } from './lib/phone.js';

export function useCollection(col, field, value) {
  const [state, setState] = useState({ items: [], error: null });
  useEffect(
    () =>
      store.watch(
        col,
        field ? [field, value] : null,
        (items) => setState({ items, error: null }),
        (error) => setState({ items: [], error }),
      ),
    [col, field, value],
  );
  return state;
}

export function useAction() {
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const run = async (fn) => {
    setError(null);
    setBusy(true);
    try {
      await fn();
      return true;
    } catch (err) {
      setError(err);
      return false;
    } finally {
      setBusy(false);
    }
  };
  return [run, error, busy];
}

const FRIENDLY = {
  'permission-denied': 'Your account is not allowed to do this. Refresh the page and try again.',
  'auth/popup-closed-by-user': 'Sign-in was closed before it finished.',
  'auth/popup-blocked': 'The browser blocked the sign-in window. Allow pop-ups and try again.',
};
export const ErrorText = ({ error }) =>
  error ? <p className="error" role="alert">{t(FRIENDLY[error.code] ?? error.message)}</p> : null;

export const AreaSelect = ({ defaultValue }) => (
  <label>
    {t('Area')}
    <select name="area" required defaultValue={defaultValue ?? ''}>
      <option value="" disabled>{t('Choose your area')}</option>
      {Object.keys(AREAS).map((a) => <option key={a}>{a}</option>)}
    </select>
  </label>
);

const LABELS = {
  posted: 'Waiting for volunteer',
  claimed: 'Volunteer on the way',
  picked_up: 'Picked up',
  delivered: 'Delivered',
  open: 'Received',
  matched: 'Food matched',
  handled: 'Handled',
};
export const Status = ({ value }) => <span className={`status ${value}`}>{t(LABELS[value] ?? value)}</span>;

export const when = (iso) => new Date(iso).toLocaleString(lang === 'ur' ? 'ur-PK' : 'en-PK', { dateStyle: 'medium', timeStyle: 'short' });

export const Logo = () => (
  <span className="logo">
    <svg width="34" height="34" viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="9" fill="#1f7a45" />
      <path d="M7 17h18a9 9 0 0 1-18 0Z" fill="#fff" />
      <path d="M12 7c-2 3 2 3 0 6M17 7c-2 3 2 3 0 6M22 7c-2 3 2 3 0 6" stroke="#ddf0c8" strokeWidth="1.8" fill="none" strokeLinecap="round" />
    </svg>
    MealMile
  </span>
);

export const Empty = ({ children }) => <p className="empty">{children}</p>;

export const Stats = ({ items }) => (
  <div className="stats">
    {items.map(([label, value]) => (
      <div className="card" key={label}><b>{value}</b><span>{label}</span></div>
    ))}
  </div>
);

const STAGES = [['posted', 'Posted'], ['claimed', 'Claimed'], ['picked_up', 'Picked up'], ['delivered', 'Delivered']];
export const Progress = ({ value }) => {
  const at = STAGES.findIndex(([key]) => key === value);
  return (
    <ol className="progress" aria-label={t('Delivery progress')}>
      {STAGES.map(([key, label], i) => <li key={key} className={i <= at ? 'done' : ''}>{t(label)}</li>)}
    </ol>
  );
};

export const GoogleButton = ({ onClick }) => (
  <button className="google" onClick={onClick}>
    <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.5 0 6.7 1.2 9.2 3.6l6.9-6.9C35.9 2.4 30.5 0 24 0 14.6 0 6.5 5.4 2.6 13.2l8 6.2C12.4 13.7 17.7 9.5 24 9.5Z" />
      <path fill="#4285F4" d="M47 24.6c0-1.6-.1-3.1-.4-4.6H24v9h12.9c-.6 3-2.3 5.5-4.8 7.200l7.700 6C44.400 38 47 31.900 47 24.600Z" />
      <path fill="#FBBC05" d="M10.5 28.6a14.500 14.500 0 0 1 0-9.200l-8-6.200a24 24 0 0 0 0 21.600l8-6.200Z" />
      <path fill="#34A853" d="M24 48c6.500 0 11.900-2.100 15.900-5.800l-7.700-6c-2.100 1.400-4.900 2.300-8.200 2.300-6.300 0-11.600-4.2-13.500-9.900l-8 6.200C6.5 42.600 14.600 48 24 48Z" />
    </svg>
    {t('Sign up with Google')}
  </button>
);

const CAPTIONS = {
  donor: 'Your extra food can be someone’s dinner tonight.',
  volunteer: 'One short ride can bring a family its meal.',
  family: 'Ask for help with dignity. Your request stays private.',
};

export const SignInCard = ({ onClick, page }) => (
  <section className="card signin">
    <Logo />
    <h2>{t('Create your account')}</h2>
    <p>{t(CAPTIONS[page] ?? 'Join to share food, deliver it, or ask for help.')}</p>
    <GoogleButton onClick={onClick} />
    <small>{t('Already a member? The same button signs you in.')}</small>
    <small>🔒 {t('Your family details are never shown publicly.')}</small>
  </section>
);

export const LangButton = () => (
  <button type="button" className="ghost lang" onClick={switchLanguage}>{lang === 'ur' ? 'English' : 'اردو'}</button>
);

// Renders nothing when the number cannot be used on WhatsApp.
export const WhatsApp = ({ phone, message, label }) => {
  const href = waLink(phone, message);
  return href ? <a className="button whatsapp" href={href} target="_blank" rel="noopener noreferrer">💬 {label}</a> : null;
};

// The photo comes from another user, so only embedded images are shown, never outside links.
export const Photo = ({ src, alt }) =>
  src?.startsWith('data:image/') ? <img className="food-photo" src={src} alt={alt} /> : null;
